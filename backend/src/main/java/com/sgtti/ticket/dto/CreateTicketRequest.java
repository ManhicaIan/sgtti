package com.sgtti.ticket.dto;

import com.sgtti.ticket.entity.Urgency;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateTicketRequest(
        @NotBlank(message = "Title is required")
        @Size(max = 150, message = "Title must have at most 150 characters") String title,

        @NotBlank(message = "Description is required")
        @Size(max = 5000, message = "Description must have at most 5000 characters") String description,

        @NotNull(message = "Category is required") Long categoryId,

        @NotNull(message = "Urgency is required") Urgency urgency) {
}