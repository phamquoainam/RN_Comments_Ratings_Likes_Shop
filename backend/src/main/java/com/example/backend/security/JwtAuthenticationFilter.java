package com.example.backend.security;

import java.io.IOException;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.example.backend.entity.User;
import com.example.backend.repository.UserRepository;

import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserRepository userRepository;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getServletPath();

        return path.startsWith("/api/register")
                || path.startsWith("/api/login")
                || path.startsWith("/api/verify-otp")
                || path.startsWith("/api/forgot-password")
                || path.startsWith("/api/reset-password");
        // || path.startsWith("/api/auth");
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String header = request.getHeader("Authorization");

        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);

            if (jwtUtil.validateToken(token)) {
                Claims claims = jwtUtil.extractAllClaims(token);

                String identifier = claims.getSubject();
                String role = claims.get("role", String.class);

                // 1. Tìm kiếm linh hoạt: Thử cả Username và Email
                User user = userRepository.findByUsername(identifier)
                        .or(() -> userRepository.findByEmail(identifier))
                        .orElse(null);

                if (user != null) {
                    if (SecurityContextHolder.getContext().getAuthentication() == null) {
                        List<GrantedAuthority> authorities = List.of(new SimpleGrantedAuthority("ROLE_" + role));

                        UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                                user.getUsername(), null, authorities);

                        SecurityContextHolder.getContext().setAuthentication(authToken);
                    }
                } else {
                    // CẢNH BÁO ĐỎ: Nếu thấy dòng này ở Console, nghĩa là Token cũ trong máy
                    // đang chứa tên tài khoản không hề tồn tại trong Database.
                    System.out.println(
                            "❌ LỖI: Token hợp lệ nhưng không tìm thấy user [" + identifier + "] trong Database!");
                }
            }
        }

        filterChain.doFilter(request, response);
    }
}
