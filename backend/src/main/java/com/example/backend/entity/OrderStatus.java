package com.example.backend.entity;

public enum OrderStatus {
    NEW, // Đơn hàng mới
    CONFIRMED, // Đã xác nhận
    PREPARING, // Đang chuẩn bị hàng
    SHIPPING, // Đang giao hàng
    DELIVERED, // Đã giao thành công
    CANCELLED, // Đã hủy
    CANCEL_REQUESTED// Yêu cầu hủy
}