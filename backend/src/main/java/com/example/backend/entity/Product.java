// com.example.backend.entity.Product.java
package com.example.backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "products")
@Data
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String description;
    private Double price; // Giá sản phẩm
    private String image; // URL ảnh sản phẩm
    private Integer stock; // Số lượng tồn kho

    private Integer soldQuantity; // Số lượng đã bán
    private Integer discountPercentage; // Phần trăm giảm giá (VD: 10, 20, 50)

    @Column(name = "category_id")
    private Long categoryId; // Liên kết danh mục

    private LocalDate createdAt;

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    private List<ProductVariant> variants;
}