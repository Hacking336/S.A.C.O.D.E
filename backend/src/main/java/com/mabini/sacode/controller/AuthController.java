package com.mabini.sacode.controller;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mabini.sacode.repository.UserRepository;
import com.mabini.sacode.repository.UserRepository.UserRecord;
import com.mabini.sacode.security.PasswordHasher;
import com.mabini.sacode.security.TokenUtil;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository users;
    private final String secret;
    private final String adminEmail;
    private final String adminPassword;
    private final String adminName;

    public AuthController(UserRepository users,
                          @Value("${app.auth.secret}") String secret,
                          @Value("${app.auth.admin-email}") String adminEmail,
                          @Value("${app.auth.admin-password}") String adminPassword,
                          @Value("${app.auth.admin-name}") String adminName) {
        this.users = users;
        this.secret = secret;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.adminName = adminName;
    }

    public static final class LoginRequest {
        public String email;
        public String password;
    }

    public static final class CreateUserRequest {
        public String fullName;
        public String email;
        public String role; // ADMIN | MAINTENANCE | INSTRUCTOR
        public String password;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        if (req == null || req.email == null || req.password == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "email and password required"));
        }
        Optional<UserRecord> found = users.findByEmail(req.email);
        if (found.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "invalid credentials"));
        }
        UserRecord u = found.get();
        if (!u.active) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "account disabled"));
        }
        if (u.passwordHash == null || !PasswordHasher.matches(req.password, u.passwordHash)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "invalid credentials"));
        }
        String token = TokenUtil.issue(secret, Map.of(
                "sub", u.id,
                "name", u.fullName == null ? "" : u.fullName,
                "email", u.email == null ? "" : u.email,
                "role", u.role == null ? "INSTRUCTOR" : u.role));
        Map<String, Object> user = new LinkedHashMap<>();
        user.put("id", u.id);
        user.put("fullName", u.fullName);
        user.put("email", u.email);
        user.put("role", u.role);
        return ResponseEntity.ok(Map.of("token", token, "user", user));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(@RequestHeader(value = "Authorization", required = false) String auth) {
        String token = bearer(auth);
        Map<String, Object> claims = TokenUtil.verify(secret, token);
        if (claims == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "unauthorized"));
        }
        Object sub = claims.get("sub");
        long id;
        try {
            id = (sub instanceof Number) ? ((Number) sub).longValue() : Long.parseLong(String.valueOf(sub));
        } catch (NumberFormatException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "unauthorized"));
        }
        Optional<UserRecord> found = users.findById(id);
        if (found.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "unauthorized"));
        }
        UserRecord u = found.get();
        Map<String, Object> user = new LinkedHashMap<>();
        user.put("id", u.id);
        user.put("fullName", u.fullName);
        user.put("email", u.email);
        user.put("role", u.role);
        return ResponseEntity.ok(Map.of("user", user));
    }

    @PostMapping("/users")
    public ResponseEntity<?> createUser(@RequestHeader(value = "Authorization", required = false) String auth,
                                        @RequestBody CreateUserRequest req) {
        Map<String, Object> claims = TokenUtil.verify(secret, bearer(auth));
        if (claims == null || !"ADMIN".equals(String.valueOf(claims.get("role")))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "admin only"));
        }
        if (req == null || req.fullName == null || req.email == null || req.password == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "fullName, email, password required"));
        }
        String role = req.role == null || req.role.isBlank() ? "MAINTENANCE" : req.role.toUpperCase();
        if (!role.equals("ADMIN") && !role.equals("MAINTENANCE") && !role.equals("INSTRUCTOR")) {
            return ResponseEntity.badRequest().body(Map.of("error", "invalid role"));
        }
        if (users.existsByEmail(req.email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", "email already exists"));
        }
        long id = users.createUser(req.fullName.trim(), req.email.trim(), role, PasswordHasher.hash(req.password));
        Map<String, Object> user = new LinkedHashMap<>();
        user.put("id", id);
        user.put("fullName", req.fullName.trim());
        user.put("email", req.email.trim());
        user.put("role", role);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("user", user));
    }

    private static String bearer(String auth) {
        if (auth == null) return null;
        String prefix = "Bearer ";
        if (auth.startsWith(prefix)) return auth.substring(prefix.length()).trim();
        return auth.trim();
    }
}