package com.sgtti.ticket.service;

import com.sgtti.ticket.dto.ChangeUrgencyRequest;
import com.sgtti.ticket.dto.CommentRequest;
import com.sgtti.ticket.dto.ResolveTicketRequest;
import com.sgtti.ticket.dto.TicketAction;
import com.sgtti.ticket.dto.TicketDetailResponse;
import com.sgtti.ticket.entity.Ticket;
import com.sgtti.ticket.entity.TicketComment;
import com.sgtti.ticket.entity.TicketEventType;
import com.sgtti.ticket.entity.TicketStatus;
import com.sgtti.ticket.repository.TicketCommentRepository;
import com.sgtti.user.entity.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;


@Service
@Transactional
public class TicketWorkflowService {

    private final TicketSupport support;
    private final TicketCommentRepository commentRepository;

    public TicketWorkflowService(TicketSupport support, TicketCommentRepository commentRepository) {
        this.support = support;
        this.commentRepository = commentRepository;
    }

    public TicketDetailResponse comment(Long id, CommentRequest request, String username) {
        User user = support.currentUser(username);
        Ticket ticket = support.findVisible(id, user);
        support.require(TicketAction.COMMENT, ticket, user);

        TicketComment comment = new TicketComment();
        comment.setTicket(ticket);
        comment.setAuthor(user);
        comment.setBody(request.text().trim());
        commentRepository.save(comment);

        if (ticket.getStatus() == TicketStatus.WAITING_FOR_REQUESTER && support.isRequester(ticket, user)) {
            transition(ticket, TicketStatus.IN_PROGRESS, user);
        }
        return support.detail(ticket, user);
    }

    public TicketDetailResponse waitForRequester(Long id, String username) {
        return change(id, username, TicketAction.WAIT, TicketStatus.WAITING_FOR_REQUESTER, null);
    }

    public TicketDetailResponse resolve(Long id, ResolveTicketRequest request, String username) {
        return change(id, username, TicketAction.RESOLVE, TicketStatus.RESOLVED, request.solution().trim());
    }

    public TicketDetailResponse confirm(Long id, String username) {
        return change(id, username, TicketAction.CONFIRM, TicketStatus.CLOSED, null);
    }

    public TicketDetailResponse rejectSolution(Long id, String username) {
        return change(id, username, TicketAction.REJECT_SOLUTION, TicketStatus.IN_PROGRESS, null);
    }

    public TicketDetailResponse cancel(Long id, String username) {
        return change(id, username, TicketAction.CANCEL, TicketStatus.CANCELLED, null);
    }

    public TicketDetailResponse changeUrgency(Long id, ChangeUrgencyRequest request, String username) {
        User user = support.currentUser(username);
        Ticket ticket = support.findVisible(id, user);
        support.require(TicketAction.CHANGE_URGENCY, ticket, user);

        if (ticket.getUrgency() == request.urgency()) {
            throw support.conflict("Urgency is already " + request.urgency().name());
        }

        String previous = ticket.getUrgency().name();
        ticket.setUrgency(request.urgency());
        support.save(ticket);
        support.record(ticket, TicketEventType.URGENCY_CHANGED, user, previous, request.urgency().name());

        return support.detail(ticket, user);
    }

    private TicketDetailResponse change(Long id, String username, TicketAction action,
                                        TicketStatus target, String solution) {
        User user = support.currentUser(username);
        Ticket ticket = support.findVisible(id, user);
        support.require(action, ticket, user);

        if (solution != null) {
            ticket.setSolution(solution);
        }
        transition(ticket, target, user);
        return support.detail(ticket, user);
    }

    private void transition(Ticket ticket, TicketStatus target, User actor) {
        TicketStatus previous = ticket.getStatus();
        ticket.setStatus(target);
        if (TicketSupport.FINAL.contains(target)) {
            ticket.setClosedAt(Instant.now());
        }
        support.save(ticket);
        support.record(ticket, TicketEventType.STATUS_CHANGED, actor, previous.name(), target.name());
    }
}