package com.example.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String role;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(name = "display_name")
    private String displayName;

    @Column(nullable = false)
    private String password;

    @Column(name = "phone", length = 15)
    private String phone;

    @Column(unique = true, nullable = false)
    private String email;

    private String otpCode;
    private LocalDateTime otpExpiration;

    private boolean isActive = false;

    @Column(name = "avatar")
    private String avatar;
}