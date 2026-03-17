package com.example.backend.dto.request;

import lombok.Data;
import java.util.List;

@Data
public class CheckoutRequest {
    private String recipientName;
    private String phone;
    private String address;
    private List<CartItemDto> items;

    @Data
    public static class CartItemDto {
        private Long productId;
        private Integer quantity;
    }
}