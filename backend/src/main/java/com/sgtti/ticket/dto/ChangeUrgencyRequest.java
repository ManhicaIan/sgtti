package com.sgtti.ticket.dto;

import com.sgtti.ticket.entity.Urgency;
import jakarta.validation.constraints.NotNull;

public record ChangeUrgencyRequest(
        @NotNull(message = "Urgency is required") Urgency urgency) {
}