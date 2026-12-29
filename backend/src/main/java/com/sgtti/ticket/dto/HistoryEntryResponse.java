package com.sgtti.ticket.dto;

import com.sgtti.ticket.entity.TicketEventType;
import com.sgtti.ticket.entity.TicketHistory;

import java.time.Instant;

public record HistoryEntryResponse(
        TicketEventType eventType,
        String actor,
        String oldValue,
        String newValue,
        Instant createdAt) {

    public static HistoryEntryResponse from(TicketHistory entry) {
        return new HistoryEntryResponse(
                entry.getEventType(),
                entry.getActor().getName(),
                entry.getOldValue(),
                entry.getNewValue(),
                entry.getCreatedAt());
    }
}