package com.sgtti.auth.service;

import java.time.LocalDate;

import com.sgtti.auth.dto.ChangePasswordRequest;
import com.sgtti.auth.dto.LoginRequest;
import com.sgtti.auth.dto.LoginResponse;
import com.sgtti.auth.dto.MeResponse;
import com.sgtti.user.entity.User;
import com.sgtti.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private static final String GENERIC_ERROR = "Invalid Credentials";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    private final String dummyHash;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.dummyHash = passwordEncoder.encode("dummy-password-for-timing");
    }

    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByUsernameIgnoreCase(request.username().trim()).orElse(null);

        String hash = user != null ? user.getPasswordHash() : dummyHash;
        boolean passwordOk = passwordEncoder.matches(request.password(), hash);

        if (user == null || !passwordOk || !user.isActive() || isExpired(user)) {
            throw invalidCredentials();
        }

        JwtService.IssuedToken issued = jwtService.generate(user.getUsername(), user.getRole());

        return new LoginResponse(issued.value(), "Bearer", issued.expiresAt(), user.getName(), user.getRole(), user.isMustChangePassword());
    }

    public MeResponse me(Jwt jwt) {
        User user = userRepository.findByUsernameIgnoreCase(jwt.getSubject()).orElseThrow(this::invalidCredentials);

        if (!user.isActive() || isExpired(user)) {
            throw invalidCredentials();
        }
        return new MeResponse(user.getUsername(), user.getName(), user.getRole(), user.isMustChangePassword());
    }

    @Transactional
    public void changePassword(Jwt jwt, ChangePasswordRequest request) {
        User user = userRepository.findByUsernameIgnoreCase(jwt.getSubject()).orElseThrow(this::invalidCredentials);

        if (!user.isActive() || isExpired(user)) {
            throw invalidCredentials();
        }
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }
        if (passwordEncoder.matches(request.newPassword(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New password must be different from the current one");
        }

        user.changePassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    private boolean isExpired(User user) {
        LocalDate validUntil = user.getValidUntil();
        return validUntil != null && validUntil.isBefore(LocalDate.now());
    }

    private ResponseStatusException invalidCredentials() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, GENERIC_ERROR);
    }
}