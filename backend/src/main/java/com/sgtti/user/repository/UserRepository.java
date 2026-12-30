package com.sgtti.user.repository;

import com.sgtti.user.entity.Role;
import com.sgtti.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsernameIgnoreCase(String username);

    boolean existsByUsernameIgnoreCase(String username);

    long countByRoleAndActiveTrue(Role role);

    List<User> findByRoleInAndActiveTrueOrderByNameAsc(Collection<Role> roles);
}
