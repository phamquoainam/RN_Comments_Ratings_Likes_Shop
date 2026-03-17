package com.example.backend.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.backend.entity.Product;
import com.example.backend.repository.ProductRepository;
import com.example.backend.service.FileStorageService;
// 1. IMPORT THÊM PRODUCT SERVICE
import com.example.backend.service.ProductService;

@RestController
@RequestMapping("/api/products")
@CrossOrigin
public class ProductController {
    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private FileStorageService fileStorageService;

    // 2. KHAI BÁO BIẾN PRODUCT SERVICE (Sửa lỗi báo đỏ)
    @Autowired
    private ProductService productService;

    @GetMapping
    public ResponseEntity<?> getProducts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "0") int page, // Mặc định trang 0
            @RequestParam(defaultValue = "10") int size // Mặc định 10 sản phẩm/trang
    ) {
        // Tạo đối tượng phân trang (có thể thêm Sort ở đây nếu muốn)
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());

        String searchKeyword = (search != null) ? search : "";

        if (categoryId != null) {
            Page<Product> productPage = productRepository.findByCategoryIdAndNameContainingIgnoreCase(categoryId,
                    searchKeyword,
                    pageable);
            return ResponseEntity.ok(productPage);
        }

        Page<Product> productPage = productRepository.findByNameContainingIgnoreCase(searchKeyword, pageable);
        return ResponseEntity.ok(productPage);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getProductDetail(@PathVariable Long id) {
        return productRepository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/best-sellers")
    public ResponseEntity<List<Product>> getBestSellers() {
        return ResponseEntity.ok(productRepository.findTop10ByOrderBySoldQuantityDesc());
    }

    @GetMapping("/deals")
    public ResponseEntity<List<Product>> getHotDeals() {
        return ResponseEntity.ok(productRepository.findTop20ByOrderByDiscountPercentageDesc());
    }

    @PostMapping("/{id}/upload-image")
    public ResponseEntity<?> uploadProductImage(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        try {
            // 1. Lưu file xuống thư mục "uploads"
            String fileName = fileStorageService.storeFile(file);

            // 2. Tạo URL tĩnh (Dùng 10.0.2.2 cho máy ảo Android hoặc IP mạng LAN
            // 192.168.x.x của bạn)
            String fileDownloadUri = "http://10.0.2.2:8080/uploads/" + fileName;

            // 3. Cập nhật vào DB
            productService.updateProductImage(id, fileDownloadUri); // Hết lỗi đỏ

            return ResponseEntity.ok().body("Upload thành công: " + fileDownloadUri);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi upload: " + e.getMessage());
        }
    }
}