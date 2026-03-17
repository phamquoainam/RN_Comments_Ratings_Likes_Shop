package com.example.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "product_variants")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductVariant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Liên kết N-1 với bảng Product
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    @JsonIgnore
    private Product product;

    @Column(nullable = false)
    private String color; // Ví dụ: Đen, Trắng, Vàng...

    @Column(nullable = false)
    private String size; // Ví dụ: S, M, L, XL...

    @Column(nullable = false)
    private int stock; // Tồn kho của CỤM MÀU+SIZE này

    @Column(name = "sold_quantity", nullable = false)
    private int soldQuantity; // Số lượng đã bán của CỤM MÀU+SIZE này
}