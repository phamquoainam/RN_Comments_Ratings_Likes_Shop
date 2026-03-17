package com.example.backend.security.filter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private final Map<String, Integer> attempts = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        if (request.getRequestURI().contains("/api/auth/login")) {
            String ip = request.getRemoteAddr();
            attempts.put(ip, attempts.getOrDefault(ip, 0) + 1);

            if (attempts.get(ip) > 5) {
                response.setStatus(429);
                response.getWriter().write("Too many login attempts");
                return;
            }
        }
        filterChain.doFilter(request, response);
    }
}
