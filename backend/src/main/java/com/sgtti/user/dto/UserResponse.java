package com.sgtti.user.dto;

import com.sgtti.user.entity.Role;
import com.sgtti.user.entity.User;

import java.time.LocalDate;

public record UserResponse(
        Long id,
        String name,
        String username,
        Role role,
        String email,
        boolean active,
        LocalDate validUntil,
        boolean mustChangePassword) {

    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getUsername(),
                user.getRole(),
                user.getEmail(),
                user.isActive(),
                user.getValidUntil(),
                user.isMustChangePassword());
    }
}