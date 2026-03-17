package com.example.backend.controller;

import java.security.Principal;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.example.backend.dto.request.ForgotPasswordRequest;
import com.example.backend.dto.request.LoginRequest;
import com.example.backend.dto.request.RegisterRequest;
import com.example.backend.dto.request.ResetPasswordRequest;
import com.example.backend.dto.request.VerifyOtpRequest;
import com.example.backend.dto.response.ApiResponse;
import com.example.backend.entity.User;
import com.example.backend.repository.UserRepository;
import com.example.backend.service.AuthService;
import com.example.backend.service.FileStorageService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin
public class AuthController {

    private final AuthService authService;
    private final FileStorageService fileStorageService;
    private final UserRepository userRepository;

    public AuthController(AuthService authService,
            FileStorageService fileStorageService,
            UserRepository userRepository) {
        this.authService = authService;
        this.fileStorageService = fileStorageService;
        this.userRepository = userRepository;
    }

    // 1. Đăng ký
    @PostMapping("/register")
    public ApiResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(
                request.getUsername(),
                request.getPassword(),
                request.getEmail());
    }

    // 2. Xác thực OTP
    @PostMapping("/verify-otp")
    public ApiResponse verifyOtp(@Valid @RequestBody VerifyOtpRequest request) {
        return authService.verifyAccount(
                request.getEmail(),
                request.getOtp());
    }

    // 3. Đăng nhập
    @PostMapping("/login")
    public ApiResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(
                request.getUsername(),
                request.getPassword());
    }

    // 4. Quên mật khẩu
    @PostMapping("/forgot-password")
    public ApiResponse forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        return authService.forgotPassword(request.getEmail());
    }

    // 5. Reset mật khẩu
    @PostMapping("/reset-password")
    public ApiResponse resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        return authService.resetPassword(
                request.getEmail(),
                request.getOtp(),
                request.getNewPassword());
    }

    // 6. Gửi OTP để cập nhật thông tin
    @PostMapping("/user/request-otp")
    public ApiResponse requestUpdateOtp(
            @RequestParam String type,
            @RequestParam String newValue,
            Principal principal) {

        if (principal == null) {
            return new ApiResponse(false, "Vui lòng đăng nhập để thực hiện", null);
        }

        return authService.requestUpdateOtp(principal.getName(), type, newValue);
    }

    // 7. Xác nhận OTP và lưu thông tin mới vào Database
    @PostMapping("/user/verify-update-otp")
    public ApiResponse verifyUpdateOtp(
            @RequestParam String type,
            @RequestParam String newValue,
            @RequestParam String otp,
            Principal principal) {

        if (principal == null) {
            return new ApiResponse(false, "Vui lòng đăng nhập để thực hiện", null);
        }

        return authService.verifyUpdateOtp(principal.getName(), type, newValue, otp);
    }

    @PostMapping(value = "/user/update-avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> updateAvatar(
            @RequestParam("avatar") MultipartFile file,
            Principal principal // Lấy thông tin người dùng từ Token
    ) {
        // 1. Kiểm tra xem người dùng đã đăng nhập chưa
        if (principal == null) {
            return ResponseEntity.status(401).body(Map.of("message", "Vui lòng đăng nhập để thực hiện"));
        }

        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "File ảnh không được để trống!"));
            }

            // 2. Lưu file vật lý vào thư mục uploads
            String fileName = fileStorageService.storeFile(file);
            String fileUrl = "http://10.0.2.2:8080/uploads/" + fileName;

            // 3. Tìm User trong Database
            // Lưu ý: principal.getName() thường trả về username hoặc email tùy vào cấu hình
            // UserDetailsService của bạn.
            String identifier = principal.getName();

            // Tùy theo logic repository của bạn mà dùng findByUsername hoặc findByEmail nhé
            User user = userRepository.findByUsername(identifier)
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy dữ liệu người dùng!"));

            // 4. Cập nhật link ảnh mới và lưu vào Database
            user.setAvatar(fileUrl);
            userRepository.save(user);

            // 5. Trả về JSON cho React Native cập nhật giao diện
            return ResponseEntity.ok(Map.of(
                    "message", "Cập nhật ảnh đại diện thành công!",
                    "avatarUrl", fileUrl));

        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("message", "Lỗi hệ thống: " + e.getMessage()));
        }
    }

    @PutMapping("/user/update-profile")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> request, Principal principal) {
        if (principal == null)
            return ResponseEntity.status(401).body("Vui lòng đăng nhập");

        String newDisplayName = request.get("name"); // Frontend đang gửi key là 'name'

        User user = userRepository.findByUsername(principal.getName())
                .or(() -> userRepository.findByEmail(principal.getName()))
                .orElseThrow(() -> new RuntimeException("Không tìm thấy User"));

        user.setDisplayName(newDisplayName); // Đổi tên hiển thị
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Cập nhật tên hiển thị thành công"));
    }
}
