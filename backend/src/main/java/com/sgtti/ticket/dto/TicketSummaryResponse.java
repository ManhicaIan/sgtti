package com.sgtti.ticket.dto;

import com.sgtti.ticket.entity.Ticket;
import com.sgtti.ticket.entity.TicketStatus;
import com.sgtti.ticket.entity.Urgency;
import com.sgtti.ticket.util.TicketCode;

import java.time.Instant;

public record TicketSummaryResponse(
        Long id,
        String code,
        String title,
        String category,
        Urgency urgency,
        TicketStatus status,
        String requester,
        String assignee,
        Instant createdAt) {

    public static TicketSummaryResponse from(Ticket ticket) {
        return new TicketSummaryResponse(
                ticket.getId(),
                TicketCode.of(ticket.getId()),
                ticket.getTitle(),
                ticket.getCategory().getName(),
                ticket.getUrgency(),
                ticket.getStatus(),
                ticket.getRequester().getName(),
                ticket.getAssignee() != null ? ticket.getAssignee().getName() : null,
                ticket.getCreatedAt());
    }
}