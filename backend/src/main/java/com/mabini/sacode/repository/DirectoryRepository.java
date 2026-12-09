package com.mabini.sacode.repository;

import java.util.List;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import jakarta.annotation.PostConstruct;

/**
 * Accounts created in Admin → Users &amp; Roles.
 *
 * <p>One row per employee/student ID number, with the whole account kept as
 * JSON so the browser can post its own shape. This mirrors the D1
 * {@code directory} table used by the hosted worker, so the same front end
 * works against either database.
 */
@Repository
public class DirectoryRepository {

    private final JdbcTemplate jdbc;

    public DirectoryRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /**
     * The table is created on start so an older database works without a
     * migration step. {@code supabase/schema.sql} creates it too.
     */
    @PostConstruct
    public void ensureTable() {
        jdbc.execute("""
                create table if not exists public.directory (
                  employee_id text        primary key,
                  data        jsonb       not null,
                  updated_at  timestamptz not null default now()
                )
                """);
    }

    /** Newest account first, as JSON text ready to hand back to the browser. */
    public List<String> findAllJson() {
        return jdbc.queryForList(
                "select data::text from public.directory order by updated_at desc",
                String.class);
    }

    /** Insert or replace the account stored under this ID number. */
    public void upsert(String employeeId, String json) {
        jdbc.update("""
                insert into public.directory (employee_id, data, updated_at)
                values (?, cast(? as jsonb), now())
                on conflict (employee_id) do update
                   set data = excluded.data,
                       updated_at = now()
                """, employeeId, json);
    }

    public boolean existsByEmployeeId(String employeeId) {
        Boolean found = jdbc.queryForObject(
                "select exists(select 1 from public.directory where employee_id = ?)",
                Boolean.class,
                employeeId);
        return Boolean.TRUE.equals(found);
    }
}
