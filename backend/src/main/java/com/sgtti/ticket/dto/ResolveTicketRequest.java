package com.sgtti.ticket.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ResolveTicketRequest(
        @NotBlank(message = "Solution is required")
        @Size(max = 5000, message = "Solution must have at most 5000 characters") String solution) {
}