package com.mabini.sacode.security;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Map;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/**
 * Minimal signed token (not full JWT, but JWT-shaped): base64url(header).base64url(payload).signature
 * Signed with HMAC-SHA256 using a shared secret. Good enough for the demo backend.
 */
public final class TokenUtil {

    private TokenUtil() {
    }

    public static String issue(String secret, Map<String, Object> claims) {
        String header = base64Url("{\"alg\":\"HS256\",\"typ\":\"JWT\"}");
        String payload = base64Url(toJson(claims));
        String signature = sign(secret, header + "." + payload);
        return header + "." + payload + "." + signature;
    }

    public static Map<String, Object> verify(String secret, String token) {
        if (token == null || token.isBlank()) {
            return null;
        }
        String[] parts = token.split("\\.");
        if (parts.length != 3) {
            return null;
        }
        String expected = sign(secret, parts[0] + "." + parts[1]);
        if (!constantTimeEquals(expected, parts[2])) {
            return null;
        }
        try {
            String json = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
            return parseJson(json);
        } catch (Exception e) {
            return null;
        }
    }

    private static String sign(String secret, String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return base64Url(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException("HMAC unavailable", e);
        }
    }

    private static String base64Url(String s) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(s.getBytes(StandardCharsets.UTF_8));
    }

    private static String base64Url(byte[] b) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(b);
    }

    private static boolean constantTimeEquals(String a, String b) {
        if (a == null || b == null || a.length() != b.length()) {
            return false;
        }
        int diff = 0;
        for (int i = 0; i < a.length(); i++) {
            diff |= a.charAt(i) ^ b.charAt(i);
        }
        return diff == 0;
    }

    private static String toJson(Map<String, Object> claims) {
        StringBuilder sb = new StringBuilder("{");
        boolean first = true;
        for (Map.Entry<String, Object> e : claims.entrySet()) {
            if (!first) sb.append(",");
            first = false;
            sb.append("\"").append(escape(e.getKey())).append("\":");
            Object v = e.getValue();
            if (v instanceof Number || v instanceof Boolean) {
                sb.append(v);
            } else {
                sb.append("\"").append(escape(String.valueOf(v))).append("\"");
            }
        }
        sb.append("}");
        return sb.toString();
    }

    private static String escape(String s) {
        return s.replace("\\", "\\\\").replace("\"", "\\\"");
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> parseJson(String json) {
        // Minimal parser: handles flat string/number/boolean values only.
        Map<String, Object> result = new java.util.LinkedHashMap<>();
        String body = json.trim();
        if (body.startsWith("{")) body = body.substring(1);
        if (body.endsWith("}")) body = body.substring(0, body.length() - 1);
        // split top-level by comma (values here are simple, no nested objects)
        for (String pair : splitTopLevel(body)) {
            int idx = pair.indexOf(':');
            if (idx < 0) continue;
            String key = unquote(pair.substring(0, idx).trim());
            String val = pair.substring(idx + 1).trim();
            if (val.startsWith("\"")) {
                result.put(key, unquote(val));
            } else if ("true".equals(val) || "false".equals(val)) {
                result.put(key, Boolean.parseBoolean(val));
            } else {
                try {
                    result.put(key, Long.parseLong(val));
                } catch (NumberFormatException ex) {
                    result.put(key, val);
                }
            }
        }
        return result;
    }

    private static java.util.List<String> splitTopLevel(String s) {
        java.util.List<String> out = new java.util.ArrayList<>();
        StringBuilder cur = new StringBuilder();
        boolean inStr = false;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '"') inStr = !inStr;
            if (c == ',' && !inStr) {
                out.add(cur.toString());
                cur.setLength(0);
            } else {
                cur.append(c);
            }
        }
        if (cur.length() > 0) out.add(cur.toString());
        return out;
    }

    private static String unquote(String s) {
        s = s.trim();
        if (s.startsWith("\"") && s.endsWith("\"") && s.length() >= 2) {
            return s.substring(1, s.length() - 1)
                    .replace("\\\"", "\"").replace("\\\\", "\\");
        }
        return s;
    }
}