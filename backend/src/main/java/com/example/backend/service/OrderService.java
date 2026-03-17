package com.example.backend.service;

import com.example.backend.entity.Order;
import com.example.backend.entity.OrderStatus;
import com.example.backend.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    // Logic xử lý khi User bấm Hủy đơn trên App
    public String cancelOrder(Long orderId, Long userId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));

        // Kiểm tra quyền (Đảm bảo user chỉ hủy được đơn của mình)
        if (!order.getUser().getId().equals(userId)) {
            throw new RuntimeException("Bạn không có quyền hủy đơn hàng này");
        }

        long minutesSinceCreated = Duration.between(order.getCreatedAt(), LocalDateTime.now()).toMinutes();

        // LUẬT 1: Đang chuẩn bị hàng -> Chuyển thành YÊU CẦU HỦY
        if (order.getStatus() == OrderStatus.PREPARING) {
            order.setStatus(OrderStatus.CANCEL_REQUESTED);
            orderRepository.save(order);
            return "Đã gửi yêu cầu hủy đơn cho Shop (Do hàng đang được chuẩn bị).";
        }

        // LUẬT 2: Đơn Mới/Đã xác nhận & Dưới 30 phút -> Cho phép hủy thẳng
        if ((order.getStatus() == OrderStatus.NEW || order.getStatus() == OrderStatus.CONFIRMED)
                && minutesSinceCreated <= 30) {
            order.setStatus(OrderStatus.CANCELLED);
            orderRepository.save(order);
            return "Đã hủy đơn hàng thành công.";
        }

        // LUẬT 3: Các trường hợp khác (Đang giao, Quá 30p...)
        throw new RuntimeException("Không thể hủy đơn hàng lúc này. Vui lòng liên hệ CSKH.");
    }

    // LUẬT 4: Chạy ngầm tự động cập nhật toàn bộ trạng thái đơn hàng
    // Đảm bảo class Application chính đã có @EnableScheduling
    @Scheduled(fixedRate = 60000) // Quét mỗi 1 phút 1 lần
    public void autoUpdateOrderStatuses() {
        LocalDateTime now = LocalDateTime.now();

        // 1. NEW -> CONFIRMED (Sau 30 phút kể từ lúc đặt)
        List<Order> newOrders = orderRepository.findByStatusAndCreatedAtBefore(
                OrderStatus.NEW, now.minusMinutes(30));
        for (Order order : newOrders) {
            order.setStatus(OrderStatus.CONFIRMED);
            orderRepository.save(order);
        }

        // 2. CONFIRMED -> PREPARING (Sau 30p tiếp theo = 60p kể từ lúc đặt)
        List<Order> confirmedOrders = orderRepository.findByStatusAndCreatedAtBefore(
                OrderStatus.CONFIRMED, now.minusMinutes(60));
        for (Order order : confirmedOrders) {
            order.setStatus(OrderStatus.PREPARING);
            orderRepository.save(order);
        }

        // 3. PREPARING -> SHIPPING (Sau 30p tiếp theo = 90p kể từ lúc đặt)
        List<Order> preparingOrders = orderRepository.findByStatusAndCreatedAtBefore(
                OrderStatus.PREPARING, now.minusMinutes(90));
        for (Order order : preparingOrders) {
            order.setStatus(OrderStatus.SHIPPING);
            orderRepository.save(order);
        }

        // 4. SHIPPING -> DELIVERED (Sau 1 ngày từ lúc SHIPPING = 1 ngày + 90p kể từ lúc
        // đặt)
        List<Order> shippingOrders = orderRepository.findByStatusAndCreatedAtBefore(
                OrderStatus.SHIPPING, now.minusDays(1).minusMinutes(90));
        for (Order order : shippingOrders) {
            order.setStatus(OrderStatus.DELIVERED);
            orderRepository.save(order);
        }
    }
}