package com.sgtti.auth.dto;

import com.sgtti.user.entity.Role;

import java.time.Instant;

public record LoginResponse(
        String token,
        String type,
        Instant expiresAt,
        String name,
        Role role,
        boolean mustChangePassword
) {
}
