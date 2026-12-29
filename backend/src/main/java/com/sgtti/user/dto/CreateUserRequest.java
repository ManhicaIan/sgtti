package com.sgtti.user.dto;

import java.time.LocalDate;

import com.sgtti.user.entity.Role;
import jakarta.validation.constraints.*;

public record CreateUserRequest(
        @NotBlank(message = "Name is required") @Size(max = 150, message = "Name must have at most 150 characters") String name,

        @NotBlank(message = "Username is required") @Size(max = 50, message = "Username must have at most 50 characters") @Pattern(regexp = "^[A-Za-z0-9._-]+$", message = "Username may only contain letters, digits, dots, hyphens and underscores") String username,

        @NotNull(message = "Role is required") Role role,

        @Email(message = "Email is not valid") @Size(max = 150, message = "Email must have at most 150 characters") String email,

        LocalDate validUntil) {
}