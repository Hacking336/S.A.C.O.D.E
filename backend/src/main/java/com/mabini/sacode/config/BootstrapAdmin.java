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
            users.findByEmail(email).ifPresent(u -> {
                if (u.passwordHash == null || u.passwordHash.isBlank()) {
                    users.updatePassword(u.id, PasswordHasher.hash(password));
                }
            });
        } else {
            users.createUser(name, email, "ADMIN", PasswordHasher.hash(password));
        }

        // The report form has no real sign-in flow yet, so the report service
        // falls back to this account when no reporter id is supplied.
        String fallbackEmail = "juan.delacruz@mabini.edu.ph";
        if (!users.existsByEmail(fallbackEmail)) {
            users.createUser("Juan Dela Cruz", fallbackEmail, "INSTRUCTOR", PasswordHasher.hash("instructor"));
        }
    }
}