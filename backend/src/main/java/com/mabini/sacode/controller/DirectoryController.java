package com.mabini.sacode.controller;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mabini.sacode.repository.DirectoryRepository;

/**
 * The account directory shared by every browser.
 *
 * <p>GET returns the accounts the admin created; POST adds or replaces one,
 * keyed by its ID number so two people cannot share an ID. The front end uses
 * this so the damage report form accepts an instructor's ID on any device.
 *
 * <p>Same contract as the hosted worker's /api/directory route.
 */
@RestController
@RequestMapping("/api/directory")
public class DirectoryController {

    private final DirectoryRepository directory;
    private final ObjectMapper json;

    public DirectoryController(DirectoryRepository directory, ObjectMapper json) {
        this.directory = directory;
        this.json = json;
    }

    @GetMapping
    public List<Map<String, Object>> list() {
        List<Map<String, Object>> rows = new ArrayList<>();
        for (String raw : directory.findAllJson()) {
            try {
                rows.add(json.readValue(raw, new TypeReference<Map<String, Object>>() { }));
            } catch (Exception ignored) {
                // Skip a row that is not valid JSON rather than failing the list.
            }
        }
        return rows;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@RequestBody Map<String, Object> body) {
        Object rawId = body.get("employeeId");
        Object rawName = body.get("name");
        String employeeId = rawId instanceof String text ? text.trim().toUpperCase() : "";
        String name = rawName instanceof String text ? text.trim() : "";

        if (employeeId.isEmpty() || name.isEmpty()) {
            return ResponseEntity.badRequest().body(error("An ID number and a name are required"));
        }

        Map<String, Object> stored = new LinkedHashMap<>(body);
        stored.put("employeeId", employeeId);
        stored.put("name", name);

        try {
            directory.upsert(employeeId, json.writeValueAsString(stored));
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(error("Failed to store the account: " + ex.getMessage()));
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(stored);
    }

    private Map<String, Object> error(String message) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("error", message);
        return body;
    }
}
