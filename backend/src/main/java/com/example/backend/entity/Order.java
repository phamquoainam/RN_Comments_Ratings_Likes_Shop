package com.example.backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Data
@Entity
@Table(name = "orders") // Tên bảng trong Database
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Liên kết với người dùng đặt hàng
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    @JsonIgnoreProperties({ "hibernateLazyInitializer", "handler", "password" }) // Ẩn password khi trả về JSON
    private User user;

    private String recipientName;
    private String phone;
    private String address;

    private Double totalAmount; // Tổng tiền của đơn
    private String paymentMethod; // Sẽ luôn set là "COD"

    @Enumerated(EnumType.STRING)
    private OrderStatus status; // Trạng thái đơn hàng

    private LocalDateTime createdAt;

    // 1 Đơn hàng có nhiều Sản phẩm (OrderItem)
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
    @JsonIgnoreProperties("order") // Tránh lỗi vòng lặp JSON vô hạn
    private List<OrderItem> items;

    // Tự động set giờ và trạng thái mặc định khi mới tạo
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (status == null)
            status = OrderStatus.NEW;
        if (paymentMethod == null)
            paymentMethod = "COD";
    }
}