package com.example.backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.backend.dto.response.ApiResponse;
import com.example.backend.entity.User;
import com.example.backend.exception.BadRequestException;
import com.example.backend.exception.UnauthorizedException;
import com.example.backend.repository.UserRepository;
import com.example.backend.security.JwtUtil;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Random;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;
    @Autowired
    private JwtUtil jwtUtil;
    @Autowired
    private JavaMailSender mailSender;

    @Transactional
    public ApiResponse register(String username, String password, String email) {
        if (userRepository.existsByUsername(username))
            throw new BadRequestException("Username đã tồn tại");
        if (userRepository.existsByEmail(email))
            throw new BadRequestException("Email đã tồn tại");

        String otp = String.valueOf(new Random().nextInt(900000) + 100000);

        User user = User.builder()
                .username(username)
                .displayName(username)
                .password(passwordEncoder.encode(password))
                .email(email)
                .role("USER")
                .otpCode(otp)
                .otpExpiration(LocalDateTime.now().plusMinutes(5))
                .isActive(false)
                .build();

        userRepository.save(user);
        sendEmail(email, "Mã kích hoạt tài khoản", "Mã OTP của bạn là: " + otp);

        return ApiResponse.success("Đăng ký thành công. Vui lòng kiểm tra email để lấy OTP.", null);
    }

    public ApiResponse verifyAccount(String email, String otp) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("Email không tồn tại"));

        if (user.isActive()) {
            throw new BadRequestException("Tài khoản đã được kích hoạt trước đó");
        }

        if (user.getOtpCode() == null
                || !user.getOtpCode().equals(otp)
                || LocalDateTime.now().isAfter(user.getOtpExpiration())) {
            throw new BadRequestException("OTP không đúng hoặc đã hết hạn");
        }

        user.setActive(true);
        user.setOtpCode(null);
        user.setOtpExpiration(null);
        userRepository.save(user);

        return ApiResponse.success("Kích hoạt tài khoản thành công!", null);
    }

    public ApiResponse login(String username, String password) {
        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(() -> new UnauthorizedException("Tài khoản hoặc mật khẩu không chính xác"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new UnauthorizedException("Tài khoản hoặc mật khẩu không chính xác");
        }

        if (!user.isActive()) {
            throw new BadRequestException("Tài khoản chưa được kích hoạt");
        }

        String token = jwtUtil.generateToken(user.getUsername(), user.getRole());

        // CHỈNH SỬA: Đóng gói User Info để trả về cho Client (React Native Store)
        Map<String, Object> userInfo = new HashMap<>();
        userInfo.put("username", user.getUsername());
        userInfo.put("displayName", user.getDisplayName());
        userInfo.put("email", user.getEmail());
        userInfo.put("role", user.getRole());
        // userInfo.put("phone", user.getPhone()); // Mở cmt này nếu Entity User của bạn
        // đã có trường phone

        return ApiResponse.success(
                "Đăng nhập thành công",
                Map.of(
                        "token", token,
                        "user", userInfo // Đẩy nguyên cục user này lên cho zustand
                ));
    }

    public ApiResponse forgotPassword(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("Email không tồn tại trong hệ thống"));

        SecureRandom random = new SecureRandom();
        String otp = String.valueOf(100000 + random.nextInt(900000));

        user.setOtpCode(otp);
        user.setOtpExpiration(LocalDateTime.now().plusMinutes(5));
        userRepository.save(user);

        sendEmail(email, "Quên mật khẩu", "Mã OTP đặt lại mật khẩu: " + otp);

        return ApiResponse.success("Đã gửi OTP đến email.", null);
    }

    public ApiResponse resetPassword(String email, String otp, String newPassword) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("Email không tồn tại"));

        if (user.getOtpCode() == null
                || !user.getOtpCode().equals(otp)
                || LocalDateTime.now().isAfter(user.getOtpExpiration())) {
            throw new BadRequestException("OTP sai hoặc đã hết hạn");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        user.setOtpCode(null);
        user.setOtpExpiration(null);
        userRepository.save(user);

        return ApiResponse.success("Đổi mật khẩu thành công. Hãy đăng nhập lại.", null);
    }

    // --- CÁC HÀM MỚI PHỤC VỤ TRANG PROFILE ---

    public ApiResponse requestUpdateOtp(String identifier, String type, String newValue) {
        User user = userRepository.findByUsername(identifier)
                .or(() -> userRepository.findByEmail(identifier))
                .orElseThrow(() -> new BadRequestException("Không tìm thấy người dùng"));

        // Tạo OTP 6 số
        SecureRandom random = new SecureRandom();
        String otpCode = String.valueOf(100000 + random.nextInt(900000));

        user.setOtpCode(otpCode);
        user.setOtpExpiration(LocalDateTime.now().plusMinutes(5));
        userRepository.save(user);

        // PHÂN LUỒNG LOGIC: Email vs Console
        if ("password".equals(type)) {
            sendEmail(user.getEmail(), "Xác nhận đổi mật khẩu",
                    "Mã OTP để thay đổi mật khẩu của bạn là: " + otpCode + ". Có hiệu lực trong 5 phút.");
            return ApiResponse.success("Đã gửi mã xác thực về Email", null);
        } else if ("phone".equals(type)) {
            // Chỉ in ra Console
            System.out.println("=========================================");
            System.out.println("📱 YÊU CẦU ĐỔI SỐ ĐIỆN THOẠI (" + newValue + ")");
            System.out.println("🔐 MÃ OTP XÁC NHẬN LÀ: " + otpCode);
            System.out.println("=========================================");
            return ApiResponse.success("Đã xuất mã OTP ra Console (Môi trường Dev)", null);
        }

        throw new BadRequestException("Loại cập nhật không hợp lệ");
    }

    // Trong file AuthService.java

    public ApiResponse verifyUpdateOtp(String identifier, String type, String newValue, String otp) {
        User user = userRepository.findByUsername(identifier)
                .or(() -> userRepository.findByEmail(identifier))
                .orElseThrow(() -> new BadRequestException("Không tìm thấy người dùng"));

        if (user.getOtpCode() == null || !user.getOtpCode().equals(otp)) {
            throw new BadRequestException("Mã OTP không chính xác");
        }
        if (LocalDateTime.now().isAfter(user.getOtpExpiration())) {
            throw new BadRequestException("Mã OTP đã hết hạn");
        }

        // Cập nhật thông tin dựa trên loại
        if ("password".equals(type)) {
            user.setPassword(passwordEncoder.encode(newValue));
        } else if ("phone".equals(type)) {
            // ĐÃ MỞ KHÓA: Lưu trực tiếp số điện thoại mới vào Database
            user.setPhone(newValue);
        }

        // Xóa OTP sau khi dùng
        user.setOtpCode(null);
        user.setOtpExpiration(null);
        userRepository.save(user); // Lưu toàn bộ User (kèm Phone mới) xuống DB

        return ApiResponse.success("Cập nhật thành công!", null);
    }

    private void sendEmail(String to, String subject, String body) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject(subject);
        message.setText(body);
        mailSender.send(message);
    }
}