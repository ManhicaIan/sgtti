package com.sgtti.ticket.dto;

import com.sgtti.ticket.entity.Ticket;
import com.sgtti.ticket.entity.TicketComment;
import com.sgtti.ticket.entity.TicketHistory;
import com.sgtti.ticket.entity.TicketStatus;
import com.sgtti.ticket.entity.Urgency;
import com.sgtti.ticket.util.TicketCode;

import java.time.Instant;
import java.util.List;
import java.util.Set;

public record TicketDetailResponse(
        Long id,
        String code,
        String title,
        String description,
        String category,
        Urgency urgency,
        TicketStatus status,
        String requester,
        String assignee,
        String solution,
        Instant createdAt,
        Instant updatedAt,
        Instant closedAt,
        Set<TicketAction> actions,
        List<CommentResponse> comments,
        List<HistoryEntryResponse> history) {

    public static TicketDetailResponse from(Ticket ticket,
                                            List<TicketComment> comments,
                                            List<TicketHistory> history,
                                            Set<TicketAction> actions) {
        return new TicketDetailResponse(
                ticket.getId(),
                TicketCode.of(ticket.getId()),
                ticket.getTitle(),
                ticket.getDescription(),
                ticket.getCategory().getName(),
                ticket.getUrgency(),
                ticket.getStatus(),
                ticket.getRequester().getName(),
                ticket.getAssignee() != null ? ticket.getAssignee().getName() : null,
                ticket.getSolution(),
                ticket.getCreatedAt(),
                ticket.getUpdatedAt(),
                ticket.getClosedAt(),
                actions,
                comments.stream().map(CommentResponse::from).toList(),
                history.stream().map(HistoryEntryResponse::from).toList());
    }
}