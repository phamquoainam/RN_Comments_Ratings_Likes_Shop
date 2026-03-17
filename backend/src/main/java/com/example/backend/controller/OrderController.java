package com.example.backend.controller;

import com.example.backend.entity.*;
import com.example.backend.repository.*;
import com.example.backend.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example.backend.dto.request.CheckoutRequest;

import java.security.Principal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrderService orderService;

    // SỬA ĐỔI: Không ném Exception ở đây để tránh lỗi 500 khi DB chưa cập nhật kịp
    private User getCurrentUser(Principal principal) {
        if (principal == null)
            return null;

        String identifier = principal.getName(); // "nampro1595"

        // Thử tìm theo Username, nếu không có thử tìm theo Email
        return userRepository.findByUsername(identifier)
                .or(() -> userRepository.findByEmail(identifier))
                .orElse(null); // Trả về null thay vì ném lỗi
    }

    @PostMapping("/checkout")
    public ResponseEntity<?> createOrder(@RequestBody CheckoutRequest request, Principal principal) {
        User currentUser = getCurrentUser(principal);

        Order order = new Order();

        // Gán chủ đơn nếu tìm thấy trong hệ thống
        if (currentUser != null) {
            order.setUser(currentUser);
        }

        // Tên người nhận, SĐT, Địa chỉ: Chấp nhận bất kỳ thông tin nào từ Form
        order.setRecipientName(request.getRecipientName());
        order.setPhone(request.getPhone());
        order.setAddress(request.getAddress());

        // Đảm bảo các giá trị mặc định cho phương thức thanh toán COD
        order.setPaymentMethod("COD");
        order.setStatus(OrderStatus.NEW);

        double total = 0.0;
        List<OrderItem> orderItems = new ArrayList<>();

        for (CheckoutRequest.CartItemDto itemDto : request.getItems()) {
            Product product = productRepository.findById(itemDto.getProductId())
                    .orElseThrow(() -> new RuntimeException("Sản phẩm không tồn tại ID: " + itemDto.getProductId()));

            double finalPrice = product.getPrice();
            if (product.getDiscountPercentage() != null && product.getDiscountPercentage() > 0) {
                finalPrice = finalPrice * (1 - product.getDiscountPercentage() / 100.0);
            }

            total += finalPrice * itemDto.getQuantity();

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setQuantity(itemDto.getQuantity());
            orderItem.setPriceAtPurchase(finalPrice);
            orderItems.add(orderItem);
        }

        order.setTotalAmount(total);
        order.setItems(orderItems);

        // Lưu xuống Database
        orderRepository.save(order);

        return ResponseEntity.ok().body("Đặt hàng thành công!");
    }

    @GetMapping("/my-orders")
    public ResponseEntity<?> getMyOrders(Principal principal) {
        User currentUser = getCurrentUser(principal);
        if (currentUser == null) {
            return ResponseEntity.status(401).body("Không tìm thấy thông tin tài khoản");
        }
        List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(currentUser.getId());
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getOrderDetail(@PathVariable Long id, Principal principal) {
        User currentUser = getCurrentUser(principal);
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));

        // Kiểm tra bảo mật: Nếu đơn hàng có gắn user, thì phải đúng chủ mới được xem
        if (order.getUser() != null && currentUser != null) {
            if (!order.getUser().getId().equals(currentUser.getId())) {
                return ResponseEntity.status(403).body("Bạn không có quyền xem đơn hàng này");
            }
        }
        return ResponseEntity.ok(order);
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<?> cancelMyOrder(@PathVariable Long id, Principal principal) {
        try {
            User currentUser = getCurrentUser(principal);
            if (currentUser == null)
                throw new RuntimeException("Bạn cần đăng nhập để hủy đơn");

            String message = orderService.cancelOrder(id, currentUser.getId());
            return ResponseEntity.ok(message);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}