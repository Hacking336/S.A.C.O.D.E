package com.mabini.sacode.config;

import java.io.IOException;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.mabini.sacode.security.TokenUtil;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Lightweight bearer-token guard so admin/maintenance endpoints are not
 * publicly writable. Reads the shared secret from app.auth.secret and
 * validates the JWT-shaped token issued by AuthController.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
public class AuthFilter extends OncePerRequestFilter {

    private final String secret;
    private final boolean enforceWrites;

    public AuthFilter(@Value("${app.auth.secret}") String secret,
                      @Value("${app.auth.enforce-writes:true}") boolean enforceWrites) {
        this.secret = secret;
        this.enforceWrites = enforceWrites;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        String path = request.getRequestURI();
        String method = request.getMethod();

        // CORS preflight always passes.
        if ("OPTIONS".equalsIgnoreCase(method)) {
            chain.doFilter(request, response);
            return;
        }

        // Local demo mode: when no real auth is configured, do not block the
        // front end's writes. Production keeps enforce-writes on.
        if (!enforceWrites) {
            chain.doFilter(request, response);
            return;
        }

        // Public read endpoints and auth login are open.
        boolean protectedMutation = false;
        boolean adminOnly = false;

        if (path.startsWith("/api/auth/users")) {
            protectedMutation = true;
            adminOnly = true;
        } else if (path.startsWith("/api/reports")) {
            // Mutating report operations require an authenticated user.
            if ("POST".equalsIgnoreCase(method) || "PATCH".equalsIgnoreCase(method)
                    || "PUT".equalsIgnoreCase(method) || "DELETE".equalsIgnoreCase(method)) {
                protectedMutation = true;
            }
        }

        if (!protectedMutation) {
            chain.doFilter(request, response);
            return;
        }

        String auth = request.getHeader("Authorization");
        String token = null;
        if (auth != null) {
            String prefix = "Bearer ";
            if (auth.startsWith(prefix)) {
                token = auth.substring(prefix.length()).trim();
            } else {
                token = auth.trim();
            }
        }

        var claims = TokenUtil.verify(secret, token);
        if (claims == null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().write("{\"error\":\"unauthorized\"}");
            return;
        }

        if (adminOnly && !"ADMIN".equals(String.valueOf(claims.get("role")))) {
            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            response.setContentType("application/json");
            response.getWriter().write("{\"error\":\"admin only\"}");
            return;
        }

        chain.doFilter(request, response);
    }
}
