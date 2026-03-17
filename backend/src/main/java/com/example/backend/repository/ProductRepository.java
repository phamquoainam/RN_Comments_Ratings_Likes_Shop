package com.example.backend.repository;

import com.example.backend.entity.Product;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    // Tìm kiếm sản phẩm theo tên (không phân biệt hoa thường)
    Page<Product> findByNameContainingIgnoreCase(String name, Pageable pageable);

    // Tìm kiếm sản phẩm theo Category và Tên
    Page<Product> findByCategoryIdAndNameContainingIgnoreCase(Long categoryId, String name, Pageable pageable);

    // Lấy top 10 sản phẩm có soldQuantity cao nhất
    List<Product> findTop10ByOrderBySoldQuantityDesc();

    // Lấy 20 sản phẩm có discountPercentage cao nhất
    List<Product> findTop20ByOrderByDiscountPercentageDesc();
}