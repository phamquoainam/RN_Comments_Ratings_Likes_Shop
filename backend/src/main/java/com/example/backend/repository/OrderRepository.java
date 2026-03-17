package com.example.backend.repository;

import com.example.backend.entity.Order;
import com.example.backend.entity.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    // 1. Lấy danh sách đơn hàng của một User, sắp xếp đơn mới nhất lên đầu
    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);

    // 2. Tìm các đơn hàng đang ở trạng thái cụ thể và được tạo trước 1 mốc thời
    // gian (Dùng cho hàm tự động xác nhận sau 30 phút)
    List<Order> findByStatusAndCreatedAtBefore(OrderStatus status, LocalDateTime time);
}