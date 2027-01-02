package com.sgtti.ticket.service;

import com.sgtti.ticket.dto.TicketAction;
import com.sgtti.ticket.dto.TicketDetailResponse;
import com.sgtti.ticket.entity.Ticket;
import com.sgtti.ticket.entity.TicketEventType;
import com.sgtti.ticket.entity.TicketHistory;
import com.sgtti.ticket.entity.TicketStatus;
import com.sgtti.ticket.repository.TicketCommentRepository;
import com.sgtti.ticket.repository.TicketHistoryRepository;
import com.sgtti.ticket.repository.TicketRepository;
import com.sgtti.user.entity.Role;
import com.sgtti.user.entity.User;
import com.sgtti.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.EnumSet;
import java.util.Set;

@Component
public class TicketSupport {

    public static final Set<TicketStatus> ACTIVE = EnumSet.of(
            TicketStatus.OPEN, TicketStatus.IN_PROGRESS, TicketStatus.WAITING_FOR_REQUESTER);

    public static final Set<TicketStatus> FINAL = EnumSet.of(
            TicketStatus.CLOSED, TicketStatus.CANCELLED);

    private static final int HISTORY_VALUE_MAX = 100;

    private final UserRepository userRepository;
    private final TicketRepository ticketRepository;
    private final TicketHistoryRepository historyRepository;
    private final TicketCommentRepository commentRepository;

    public TicketSupport(UserRepository userRepository,
                         TicketRepository ticketRepository,
                         TicketHistoryRepository historyRepository,
                         TicketCommentRepository commentRepository) {
        this.userRepository = userRepository;
        this.ticketRepository = ticketRepository;
        this.historyRepository = historyRepository;
        this.commentRepository = commentRepository;
    }

    public User currentUser(String username) {
        User user = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid Credentials"));
        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid Credentials");
        }
        return user;
    }

    public boolean canViewAll(Role role) {
        return role == Role.TECHNICIAN || role == Role.IT_HEAD;
    }

    public void requireStaff(User user) {
        if (!canViewAll(user.getRole())) {
            throw forbidden();
        }
    }

    public void requireRole(User user, Role role) {
        if (user.getRole() != role) {
            throw forbidden();
        }
    }

    public Ticket findVisible(Long id, User user) {
        Ticket ticket = ticketRepository.findDetailedById(id).orElseThrow(this::notFound);
        if (!isRequester(ticket, user) && !canViewAll(user.getRole())) {
            throw notFound();
        }
        return ticket;
    }

    public boolean isRequester(Ticket ticket, User user) {
        return ticket.getRequester().getId().equals(user.getId());
    }

    public boolean isAssignee(Ticket ticket, User user) {
        return ticket.getAssignee() != null && ticket.getAssignee().getId().equals(user.getId());
    }

    public Set<TicketAction> actionsFor(Ticket ticket, User user) {
        TicketStatus status = ticket.getStatus();
        boolean requester = isRequester(ticket, user);
        boolean assignee = isAssignee(ticket, user);
        boolean head = user.getRole() == Role.IT_HEAD;
        boolean handler = assignee || head;

        Set<TicketAction> actions = EnumSet.noneOf(TicketAction.class);

        if (user.getRole() == Role.TECHNICIAN && status == TicketStatus.OPEN && ticket.getAssignee() == null) {
            actions.add(TicketAction.ASSUME);
        }
        if (head && ACTIVE.contains(status)) {
            actions.add(TicketAction.ASSIGN);
        }
        if ((requester || handler) && !FINAL.contains(status)) {
            actions.add(TicketAction.COMMENT);
        }
        if (handler && status == TicketStatus.IN_PROGRESS) {
            actions.add(TicketAction.WAIT);
        }
        if (handler && (status == TicketStatus.IN_PROGRESS || status == TicketStatus.WAITING_FOR_REQUESTER)) {
            actions.add(TicketAction.RESOLVE);
        }
        if (requester && status == TicketStatus.RESOLVED) {
            actions.add(TicketAction.CONFIRM);
            actions.add(TicketAction.REJECT_SOLUTION);
        }
        if ((requester || head) && status == TicketStatus.OPEN) {
            actions.add(TicketAction.CANCEL);
        }
        if (handler && ACTIVE.contains(status)) {
            actions.add(TicketAction.CHANGE_URGENCY);
        }
        return actions;
    }

    public void require(TicketAction action, Ticket ticket, User user) {
        if (actionsFor(ticket, user).contains(action)) {
            return;
        }
        boolean involved = isRequester(ticket, user) || isAssignee(ticket, user)
                || user.getRole() == Role.IT_HEAD;
        throw involved ? conflict("Action not available in the current state") : forbidden();
    }

    public TicketDetailResponse detail(Ticket ticket, User user) {
        return TicketDetailResponse.from(
                ticket,
                commentRepository.findByTicketIdOrderByCreatedAtAsc(ticket.getId()),
                historyRepository.findByTicketIdOrderByCreatedAtAsc(ticket.getId()),
                actionsFor(ticket, user));
    }

    public void save(Ticket ticket) {
        try {
            ticketRepository.saveAndFlush(ticket);
        } catch (ObjectOptimisticLockingFailureException e) {
            throw conflict("Ticket was changed by someone else");
        }
    }

    public TicketHistory record(Ticket ticket, TicketEventType type, User actor,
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

    public ResponseStatusException forbidden() {
        return new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
    }

    public ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found");
    }

    public ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}