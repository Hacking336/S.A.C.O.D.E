package com.mabini.sacode.repository;

import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class UserRepository {

    private final JdbcTemplate jdbc;

    public UserRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public Optional<Long> findIdByEmail(String email) {
        return jdbc.query(
                "select id from public.users where lower(email) = lower(?)",
                rs -> {
                    if (rs.next()) {
                        return Optional.of(rs.getLong("id"));
                    }
                    return Optional.empty();
                },
                email);
    }

    public Optional<String> findNameById(Long id) {
        return jdbc.query(
                "select full_name from public.users where id = ?",
                rs -> {
                    if (rs.next()) {
                        return Optional.ofNullable(rs.getString("full_name"));
                    }
                    return Optional.empty();
                },
                id);
    }

    /** Fallback reporter while the front end has no real sign-in flow. */
    public Optional<Long> findDefaultInstructorId() {
        return jdbc.query(
                "select id from public.users where role = 'INSTRUCTOR' order by id limit 1",
                rs -> {
                    if (rs.next()) {
                        return Optional.of(rs.getLong("id"));
                    }
                    return Optional.empty();
                });
    }

    public static final class UserRecord {
        public final long id;
        public final String fullName;
        public final String email;
        public final String role;
        public final String passwordHash;
        public final boolean active;

        public UserRecord(long id, String fullName, String email, String role, String passwordHash, boolean active) {
            this.id = id;
            this.fullName = fullName;
            this.email = email;
            this.role = role;
            this.passwordHash = passwordHash;
            this.active = active;
        }
    }

    public Optional<UserRecord> findByEmail(String email) {
        return jdbc.query(
                "select id, full_name, email, role, password_hash, is_active from public.users where lower(email) = lower(?)",
                rs -> {
                    if (rs.next()) {
                        return Optional.of(new UserRecord(
                                rs.getLong("id"),
                                rs.getString("full_name"),
                                rs.getString("email"),
                                rs.getString("role"),
                                rs.getString("password_hash"),
                                rs.getBoolean("is_active")));
                    }
                    return Optional.empty();
                },
                email);
    }

    public Optional<UserRecord> findById(long id) {
        return jdbc.query(
                "select id, full_name, email, role, password_hash, is_active from public.users where id = ?",
                rs -> {
                    if (rs.next()) {
                        return Optional.of(new UserRecord(
                                rs.getLong("id"),
                                rs.getString("full_name"),
                                rs.getString("email"),
                                rs.getString("role"),
                                rs.getString("password_hash"),
                                rs.getBoolean("is_active")));
                    }
                    return Optional.empty();
                },
                id);
    }

    public long createUser(String fullName, String email, String role, String passwordHash) {
        Long id = jdbc.queryForObject(
                "insert into public.users (full_name, email, role, password_hash) values (?, ?, ?, ?) returning id",
                Long.class,
                fullName, email, role, passwordHash);
        return id == null ? -1L : id;
    }

    public void updatePassword(long userId, String passwordHash) {
        jdbc.update("update public.users set password_hash = ? where id = ?", passwordHash, userId);
    }

    public boolean existsByEmail(String email) {
        Integer n = jdbc.queryForObject(
                "select count(*) from public.users where lower(email) = lower(?)",
                Integer.class, email);
        return n != null && n > 0;
    }
}