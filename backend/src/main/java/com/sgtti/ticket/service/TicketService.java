package com.sgtti.ticket.service;

import com.sgtti.ticket.dto.AssignTicketRequest;
import com.sgtti.ticket.dto.CategoryResponse;
import com.sgtti.ticket.dto.CreateTicketRequest;
import com.sgtti.ticket.dto.TechnicianResponse;
import com.sgtti.ticket.dto.TicketAction;
import com.sgtti.ticket.dto.TicketDetailResponse;
import com.sgtti.ticket.dto.TicketSummaryResponse;
import com.sgtti.ticket.entity.Category;
import com.sgtti.ticket.entity.Ticket;
import com.sgtti.ticket.entity.TicketEventType;
import com.sgtti.ticket.entity.TicketHistory;
import com.sgtti.ticket.entity.TicketStatus;
import com.sgtti.ticket.repository.CategoryRepository;
import com.sgtti.ticket.repository.TicketHistoryRepository;
import com.sgtti.ticket.repository.TicketRepository;
import com.sgtti.user.entity.Role;
import com.sgtti.user.entity.User;
import com.sgtti.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;

@Service
@Transactional
public class TicketService {

    private static final Set<TicketStatus> ASSIGNABLE = EnumSet.of(
            TicketStatus.OPEN, TicketStatus.IN_PROGRESS, TicketStatus.WAITING_FOR_REQUESTER);

    private static final int HISTORY_VALUE_MAX = 100;

    private final TicketRepository ticketRepository;
    private final TicketHistoryRepository historyRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public TicketService(TicketRepository ticketRepository,
                         TicketHistoryRepository historyRepository,
                         CategoryRepository categoryRepository,
                         UserRepository userRepository) {
        this.ticketRepository = ticketRepository;
        this.historyRepository = historyRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listCategories() {
        return categoryRepository.findByActiveTrueOrderByIdAsc().stream()
                .map(CategoryResponse::from)
                .toList();
    }

    public TicketDetailResponse create(CreateTicketRequest request, String username) {
        User requester = currentUser(username);

        Category category = categoryRepository.findById(request.categoryId())
                .filter(Category::isActive)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid category"));

        Ticket ticket = new Ticket();
        ticket.setTitle(request.title().trim());
        ticket.setDescription(request.description().trim());
        ticket.setCategory(category);
        ticket.setUrgency(request.urgency());
        ticket.setRequester(requester);
        ticket = ticketRepository.save(ticket);

        TicketHistory created = record(ticket, TicketEventType.CREATED, requester,
                null, ticket.getStatus().name());

        return TicketDetailResponse.from(ticket, List.of(created), actionsFor(ticket, requester));
    }

    @Transactional(readOnly = true)
    public List<TicketSummaryResponse> listMine(String username) {
        User user = currentUser(username);
        return ticketRepository.findByRequesterIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(TicketSummaryResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TicketSummaryResponse> listAll(String username) {
        requireStaff(currentUser(username));
        return ticketRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(TicketSummaryResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TicketSummaryResponse> listQueue(String username) {
        requireStaff(currentUser(username));
        List<Ticket> tickets = new ArrayList<>(
                ticketRepository.findByStatusAndAssigneeIsNull(TicketStatus.OPEN));
        tickets.sort(Comparator
                .comparingInt((Ticket t) -> -t.getUrgency().ordinal())
                .thenComparing(Ticket::getCreatedAt));
        return tickets.stream().map(TicketSummaryResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<TicketSummaryResponse> listAssigned(String username) {
        User user = currentUser(username);
        requireStaff(user);
        return ticketRepository.findByAssigneeIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(TicketSummaryResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TechnicianResponse> listTechnicians(String username) {
        requireRole(currentUser(username), Role.IT_HEAD);
        Set<TicketStatus> inProgress =
                EnumSet.of(TicketStatus.IN_PROGRESS, TicketStatus.WAITING_FOR_REQUESTER);
        return userRepository.findByRoleInAndActiveTrueOrderByNameAsc(
                        List.of(Role.TECHNICIAN, Role.IT_HEAD)).stream()
                .map(u -> new TechnicianResponse(u.getId(), u.getName(),
                        ticketRepository.countByAssigneeIdAndStatusIn(u.getId(), inProgress)))
                .toList();
    }

    @Transactional(readOnly = true)
    public TicketDetailResponse get(Long id, String username) {
        User user = currentUser(username);
        Ticket ticket = findVisible(id, user);
        return detail(ticket, user);
    }

    public TicketDetailResponse assume(Long id, String username) {
        User user = currentUser(username);
        requireRole(user, Role.TECHNICIAN);

        Ticket ticket = ticketRepository.findDetailedById(id).orElseThrow(this::notFound);
        if (ticket.getStatus() != TicketStatus.OPEN || ticket.getAssignee() != null) {
            throw conflict("Ticket already assigned");
        }

        applyAssignment(ticket, user, user);
        return detail(ticket, user);
    }

    public TicketDetailResponse assign(Long id, AssignTicketRequest request, String username) {
        User actor = currentUser(username);
        requireRole(actor, Role.IT_HEAD);

        Ticket ticket = ticketRepository.findDetailedById(id).orElseThrow(this::notFound);
        if (!ASSIGNABLE.contains(ticket.getStatus())) {
            throw conflict("Ticket can no longer be assigned");
        }

        User assignee = userRepository.findById(request.assigneeId())
                .filter(User::isActive)
                .filter(u -> u.getRole() == Role.TECHNICIAN || u.getRole() == Role.IT_HEAD)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid technician"));

        if (ticket.getAssignee() != null && ticket.getAssignee().getId().equals(assignee.getId())) {
            throw conflict("Ticket already assigned to this technician");
        }

        applyAssignment(ticket, assignee, actor);
        return detail(ticket, actor);
    }

    private void applyAssignment(Ticket ticket, User assignee, User actor) {
        User previous = ticket.getAssignee();
        boolean wasOpen = ticket.getStatus() == TicketStatus.OPEN;

        ticket.setAssignee(assignee);
        if (wasOpen) {
            ticket.setStatus(TicketStatus.IN_PROGRESS);
        }

        try {
            ticketRepository.saveAndFlush(ticket);
        } catch (ObjectOptimisticLockingFailureException e) {
            throw conflict("Ticket was changed by someone else");
        }

        if (previous == null) {
            record(ticket, TicketEventType.ASSIGNED, actor, null, assignee.getName());
        } else {
            record(ticket, TicketEventType.REASSIGNED, actor, previous.getName(), assignee.getName());
        }
        if (wasOpen) {
            record(ticket, TicketEventType.STATUS_CHANGED, actor,
                    TicketStatus.OPEN.name(), TicketStatus.IN_PROGRESS.name());
        }
    }

    // ---------- Helpers ----------

    private Ticket findVisible(Long id, User user) {
        Ticket ticket = ticketRepository.findDetailedById(id).orElseThrow(this::notFound);
        boolean owner = ticket.getRequester().getId().equals(user.getId());
        if (!owner && !canViewAll(user.getRole())) {
            throw notFound();
        }
        return ticket;
    }

    private TicketDetailResponse detail(Ticket ticket, User user) {
        List<TicketHistory> history = historyRepository.findByTicketIdOrderByCreatedAtAsc(ticket.getId());
        return TicketDetailResponse.from(ticket, history, actionsFor(ticket, user));
    }

    // What this user may do with this ticket right now
    private Set<TicketAction> actionsFor(Ticket ticket, User user) {
        Set<TicketAction> actions = EnumSet.noneOf(TicketAction.class);
        if (user.getRole() == Role.TECHNICIAN
                && ticket.getStatus() == TicketStatus.OPEN
                && ticket.getAssignee() == null) {
            actions.add(TicketAction.ASSUME);
        }
        if (user.getRole() == Role.IT_HEAD && ASSIGNABLE.contains(ticket.getStatus())) {
            actions.add(TicketAction.ASSIGN);
        }
        return actions;
    }

    private TicketHistory record(Ticket ticket, TicketEventType type, User actor,
                                 String oldValue, String newValue) {
        TicketHistory entry = new TicketHistory();
        entry.setTicket(ticket);
        entry.setEventType(type);
        entry.setActor(actor);
        entry.setOldValue(limit(oldValue));
        entry.setNewValue(limit(newValue));
        return historyRepository.save(entry);
    }

    private String limit(String value) {
        if (value == null || value.length() <= HISTORY_VALUE_MAX) {
            return value;
        }
        return value.substring(0, HISTORY_VALUE_MAX);
    }

    private User currentUser(String username) {
        User user = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid Credentials"));
        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid Credentials");
        }
        return user;
    }

    private boolean canViewAll(Role role) {
        return role == Role.TECHNICIAN || role == Role.IT_HEAD;
    }

    private void requireStaff(User user) {
        if (!canViewAll(user.getRole())) {
            throw forbidden();
        }
    }

    private void requireRole(User user, Role role) {
        if (user.getRole() != role) {
            throw forbidden();
        }
    }

    private ResponseStatusException forbidden() {
        return new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
    }

    private ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found");
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}