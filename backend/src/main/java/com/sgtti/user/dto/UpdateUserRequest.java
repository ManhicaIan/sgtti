package com.sgtti.user.dto;


import java.time.LocalDate;

import com.sgtti.user.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateUserRequest(
        @NotBlank(message = "Name is required") @Size(max = 150, message = "Name must have at most 150 characters") String name,

        @NotNull(message = "Role is required") Role role,

        @Email(message = "Email is not valid") @Size(max = 150, message = "Email must have at most 150 characters") String email,

        LocalDate validUntil) {
}