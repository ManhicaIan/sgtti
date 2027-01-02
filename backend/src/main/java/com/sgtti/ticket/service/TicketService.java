package com.sgtti.ticket.service;

import com.sgtti.ticket.dto.AssignTicketRequest;
import com.sgtti.ticket.dto.CategoryResponse;
import com.sgtti.ticket.dto.CreateTicketRequest;
import com.sgtti.ticket.dto.TechnicianResponse;
import com.sgtti.ticket.dto.TicketDetailResponse;
import com.sgtti.ticket.dto.TicketSummaryResponse;
import com.sgtti.ticket.entity.Category;
import com.sgtti.ticket.entity.Ticket;
import com.sgtti.ticket.entity.TicketEventType;
import com.sgtti.ticket.entity.TicketStatus;
import com.sgtti.ticket.repository.CategoryRepository;
import com.sgtti.ticket.repository.TicketRepository;
import com.sgtti.user.entity.Role;
import com.sgtti.user.entity.User;
import com.sgtti.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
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

    private final TicketRepository ticketRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final TicketSupport support;

    public TicketService(TicketRepository ticketRepository,
                         CategoryRepository categoryRepository,
                         UserRepository userRepository,
                         TicketSupport support) {
        this.ticketRepository = ticketRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.support = support;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listCategories() {
        return categoryRepository.findByActiveTrueOrderByIdAsc().stream()
                .map(CategoryResponse::from)
                .toList();
    }

    public TicketDetailResponse create(CreateTicketRequest request, String username) {
        User requester = support.currentUser(username);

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

        support.record(ticket, TicketEventType.CREATED, requester, null, ticket.getStatus().name());
        return support.detail(ticket, requester);
    }

    @Transactional(readOnly = true)
    public List<TicketSummaryResponse> listMine(String username) {
        User user = support.currentUser(username);
        return ticketRepository.findByRequesterIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(TicketSummaryResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TicketSummaryResponse> listAll(String username) {
        support.requireStaff(support.currentUser(username));
        return ticketRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(TicketSummaryResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TicketSummaryResponse> listQueue(String username) {
        support.requireStaff(support.currentUser(username));
        List<Ticket> tickets = new ArrayList<>(
                ticketRepository.findByStatusAndAssigneeIsNull(TicketStatus.OPEN));
        tickets.sort(Comparator
                .comparingInt((Ticket t) -> -t.getUrgency().ordinal())
                .thenComparing(Ticket::getCreatedAt));
        return tickets.stream().map(TicketSummaryResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<TicketSummaryResponse> listAssigned(String username) {
        User user = support.currentUser(username);
        support.requireStaff(user);
        return ticketRepository.findByAssigneeIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(TicketSummaryResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TechnicianResponse> listTechnicians(String username) {
        support.requireRole(support.currentUser(username), Role.IT_HEAD);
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
        User user = support.currentUser(username);
        return support.detail(support.findVisible(id, user), user);
    }

    public TicketDetailResponse assume(Long id, String username) {
        User user = support.currentUser(username);
        support.requireRole(user, Role.TECHNICIAN);

        Ticket ticket = ticketRepository.findDetailedById(id).orElseThrow(support::notFound);
        if (ticket.getStatus() != TicketStatus.OPEN || ticket.getAssignee() != null) {
            throw support.conflict("Ticket already assigned");
        }

        applyAssignment(ticket, user, user);
        return support.detail(ticket, user);
    }

    public TicketDetailResponse assign(Long id, AssignTicketRequest request, String username) {
        User actor = support.currentUser(username);
        support.requireRole(actor, Role.IT_HEAD);

        Ticket ticket = ticketRepository.findDetailedById(id).orElseThrow(support::notFound);
        if (!TicketSupport.ACTIVE.contains(ticket.getStatus())) {
            throw support.conflict("Ticket can no longer be assigned");
        }

        User assignee = userRepository.findById(request.assigneeId())
                .filter(User::isActive)
                .filter(u -> u.getRole() == Role.TECHNICIAN || u.getRole() == Role.IT_HEAD)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid technician"));

        if (support.isAssignee(ticket, assignee)) {
            throw support.conflict("Ticket already assigned to this technician");
        }

        applyAssignment(ticket, assignee, actor);
        return support.detail(ticket, actor);
    }

    private void applyAssignment(Ticket ticket, User assignee, User actor) {
        User previous = ticket.getAssignee();
        boolean wasOpen = ticket.getStatus() == TicketStatus.OPEN;

        ticket.setAssignee(assignee);
        if (wasOpen) {
            ticket.setStatus(TicketStatus.IN_PROGRESS);
        }
        support.save(ticket);

        if (previous == null) {
            support.record(ticket, TicketEventType.ASSIGNED, actor, null, assignee.getName());
        } else {
            support.record(ticket, TicketEventType.REASSIGNED, actor, previous.getName(), assignee.getName());
        }
        if (wasOpen) {
            support.record(ticket, TicketEventType.STATUS_CHANGED, actor,
                    TicketStatus.OPEN.name(), TicketStatus.IN_PROGRESS.name());
        }
    }
}