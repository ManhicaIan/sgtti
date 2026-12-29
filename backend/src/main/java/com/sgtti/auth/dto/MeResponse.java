package com.sgtti.auth.dto;

import com.sgtti.user.entity.Role;

public record MeResponse(
        String username,
        String name,
        Role role,
        boolean mustChangePassword
) {
}
