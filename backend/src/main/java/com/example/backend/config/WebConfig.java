package com.example.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Cấu hình đường dẫn URL /uploads/** sẽ trỏ tới thư mục uploads/ ở thư mục gốc
        // của project
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:uploads/");
    }
}