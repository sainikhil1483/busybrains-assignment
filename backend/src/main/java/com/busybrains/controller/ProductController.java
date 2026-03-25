package com.busybrains.controller;

import com.busybrains.dto.AuthDto;
import com.busybrains.dto.ProductDto;
import com.busybrains.entity.Product;
import com.busybrains.repository.ProductRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST controller for product catalog management.
 *
 * Endpoints:
 * - GET  /api/products         → All users (public)
 * - GET  /api/products/{id}    → All users (public)
 * - POST /api/products         → Admin only
 * - PUT  /api/products/{id}    → Admin only
 * - DELETE /api/products/{id}  → Admin only
 */
@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ProductRepository productRepository;

    /**
     * Returns all active products. Accessible by everyone including unauthenticated users.
     */
    @GetMapping
    public ResponseEntity<List<Product>> getAllProducts(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search) {

        List<Product> products;

        if (search != null && !search.isBlank()) {
            products = productRepository.findByNameContainingIgnoreCaseAndActiveTrue(search);
        } else if (category != null && !category.isBlank()) {
            products = productRepository.findByCategoryAndActiveTrue(category);
        } else {
            products = productRepository.findByActiveTrue();
        }

        return ResponseEntity.ok(products);
    }

    /**
     * Returns a single product by ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable Long id) {
        return productRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Returns all available product categories.
     */
    @GetMapping("/categories")
    public ResponseEntity<List<String>> getCategories() {
        return ResponseEntity.ok(productRepository.findAllCategories());
    }

    /**
     * Creates a new product. Admin role required.
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Product> createProduct(@Valid @RequestBody ProductDto productDto) {
        Product product = mapDtoToProduct(new Product(), productDto);
        Product savedProduct = productRepository.save(product);
        return ResponseEntity.ok(savedProduct);
    }

    /**
     * Updates an existing product. Admin role required.
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateProduct(@PathVariable Long id,
                                           @Valid @RequestBody ProductDto productDto) {
        return productRepository.findById(id)
                .map(product -> {
                    mapDtoToProduct(product, productDto);
                    Product updatedProduct = productRepository.save(product);
                    return ResponseEntity.ok(updatedProduct);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Soft-deletes a product by marking it inactive. Admin role required.
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id) {
        return productRepository.findById(id)
                .map(product -> {
                    product.setActive(false);
                    productRepository.save(product);
                    return ResponseEntity.ok(new AuthDto.MessageResponse("Product deleted successfully"));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    private Product mapDtoToProduct(Product product, ProductDto dto) {
        product.setName(dto.getName());
        product.setDescription(dto.getDescription());
        product.setPrice(dto.getPrice());
        product.setCategory(dto.getCategory());
        product.setImageUrl(dto.getImageUrl());
        if (dto.getStock() != null) product.setStock(dto.getStock());
        if (dto.getRating() != null) product.setRating(dto.getRating());
        if (dto.getReviewCount() != null) product.setReviewCount(dto.getReviewCount());
        return product;
    }
}
