package com.mabini.sacode.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.mabini.sacode.repository.UserRepository;
import com.mabini.sacode.security.PasswordHasher;

@Component
public class BootstrapAdmin implements CommandLineRunner {

    private final UserRepository users;
    private final String email;
    private final String password;
    private final String name;

    public BootstrapAdmin(UserRepository users,
                          @Value("${app.auth.admin-email}") String email,
                          @Value("${app.auth.admin-password}") String password,
                          @Value("${app.auth.admin-name}") String name) {
        this.users = users;
        this.email = email;
        this.password = password;
        this.name = name;
    }

    @Override
    public void run(String... args) {
        if (users.existsByEmail(email)) {
            // ensure password is set (in case it was missing)
            users.findByEmail(email).ifPresent(u -> {
                if (u.passwordHash == null || u.passwordHash.isBlank()) {
                    users.updatePassword(u.id, PasswordHasher.hash(password));
                }
            });
            return;
        }
        users.createUser(name, email, "ADMIN", PasswordHasher.hash(password));
    }
}