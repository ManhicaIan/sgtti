package com.sgtti.user.service;

import java.time.LocalDate;
import java.util.List;

import com.sgtti.user.dto.CreateUserRequest;
import com.sgtti.user.dto.TemporaryPasswordResponse;
import com.sgtti.user.dto.UpdateUserRequest;
import com.sgtti.user.dto.UserResponse;
import com.sgtti.user.entity.Role;
import com.sgtti.user.entity.User;
import com.sgtti.user.repository.UserRepository;
import com.sgtti.user.util.TemporaryPasswordGenerator;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final TemporaryPasswordGenerator passwordGenerator;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder, TemporaryPasswordGenerator passwordGenerator) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.passwordGenerator = passwordGenerator;
    }

    public TemporaryPasswordResponse create(CreateUserRequest request) {
        String username = request.username().trim();
        if (username.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username is required");
        }
        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw usernameTaken();
        }

        String temporaryPassword = passwordGenerator.generate();

        User user = new User();

        user.setName(request.name().trim());
        user.setUsername(username);
        user.setPasswordHash(passwordEncoder.encode(temporaryPassword));
        user.setRole(request.role());
        user.setEmail(normalizeEmail(request.email()));
        user.setValidUntil(request.validUntil());

        try {
            user = userRepository.save(user);
        } catch (DataIntegrityViolationException e) {
            throw usernameTaken();
        }

        return new TemporaryPasswordResponse(UserResponse.from(user), temporaryPassword);
    }

    @Transactional(readOnly = true)
    public List<UserResponse> list() {
        return userRepository.findAll(Sort.by("name")).stream().map(UserResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public UserResponse get(Long id) {
        return UserResponse.from(find(id));
    }

    public UserResponse update(Long id, UpdateUserRequest request, String actingUsername) {
        User user = find(id);
        boolean self = isSelf(user, actingUsername);
        Role newRole = request.role();

        if (!newRole.equals(user.getRole())) {
            if (self) {
                throw conflict("You cannot change your own role");
            }
            if (isActiveAdmin(user)) {
                ensureNotLastActiveAdmin();
            }
        }

        if (self && request.validUntil() != null && request.validUntil().isBefore(LocalDate.now())) {
            throw conflict("You cannot set your own account to expire in the past");
        }

        user.setName(request.name().trim());
        user.setEmail(normalizeEmail(request.email()));
        user.setRole(newRole);
        user.setValidUntil(request.validUntil());

        return UserResponse.from(userRepository.save(user));
    }

    public UserResponse deactivate(Long id, String actingUsername) {
        User user = find(id);

        if (isSelf(user, actingUsername)) {
            throw conflict("You cannot deactivate your own account");
        }
        if (isActiveAdmin(user)) {
            ensureNotLastActiveAdmin();
        }

        user.setActive(false);
        return UserResponse.from(userRepository.save(user));
    }

    public UserResponse activate(Long id) {
        User user = find(id);
        user.setActive(true);
        return UserResponse.from(userRepository.save(user));
    }

    public TemporaryPasswordResponse resetPassword(Long id) {
        User user = find(id);

        String temporaryPassword = passwordGenerator.generate();
        user.resetPassword(passwordEncoder.encode(temporaryPassword));
        userRepository.save(user);

        return new TemporaryPasswordResponse(UserResponse.from(user), temporaryPassword);
    }

    private User find(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private boolean isSelf(User user, String actingUsername) {
        return actingUsername != null && user.getUsername().equalsIgnoreCase(actingUsername);
    }

    private boolean isActiveAdmin(User user) {
        return user.isActive() && user.getRole() == Role.ADMIN;
    }

    private void ensureNotLastActiveAdmin() {
        if (userRepository.countByRoleAndActiveTrue(Role.ADMIN) <= 1) {
            throw conflict("At least one active administrator is required");
        }
    }

    private String normalizeEmail(String email) {
        if (email == null || email.isBlank()) {
            return null;
        }
        return email.trim();
    }

    private ResponseStatusException usernameTaken() {
        return conflict("Username already in use");
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}
