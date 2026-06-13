package com.goldenmart.service;

import com.goldenmart.dto.*;
import com.goldenmart.model.*;
import com.goldenmart.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductPage listProducts(String search, Long categoryId, String sortBy, String sortDir, int page, int size) {
        Sort.Direction dir = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        String sortField = switch (sortBy == null ? "" : sortBy) {
            case "price" -> "price";
            case "rating" -> "rating";
            case "name" -> "name";
            default -> "createdAt";
        };
        Pageable pageable = PageRequest.of(page, size, Sort.by(dir, sortField));
        Page<Product> result = productRepository.findWithFilters(
                (search == null || search.isBlank()) ? null : search,
                categoryId,
                pageable
        );
        return ProductPage.builder()
                .content(result.getContent().stream().map(ProductDto::from).collect(Collectors.toList()))
                .totalElements(result.getTotalElements())
                .totalPages(result.getTotalPages())
                .number(result.getNumber())
                .size(result.getSize())
                .build();
    }

    public ProductDto getById(Long id) {
        return ProductDto.from(findOrThrow(id));
    }

    @Transactional
    public ProductDto create(ProductRequest req, User seller) {
        Category cat = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));
        Product p = Product.builder()
                .name(req.getName())
                .description(req.getDescription())
                .price(req.getPrice())
                .stock(req.getStock())
                .imageUrl(req.getImageUrl())
                .category(cat)
                .seller(seller)
                .build();
        return ProductDto.from(productRepository.save(p));
    }

    @Transactional
    public ProductDto update(Long id, ProductRequest req, User caller) {
        Product p = findOrThrow(id);
        if (caller.getRole() != User.Role.ADMIN && !p.getSeller().getId().equals(caller.getId())) {
            throw new RuntimeException("Not authorized");
        }
        if (req.getName() != null) p.setName(req.getName());
        if (req.getDescription() != null) p.setDescription(req.getDescription());
        if (req.getPrice() != null) p.setPrice(req.getPrice());
        if (req.getStock() != null) p.setStock(req.getStock());
        if (req.getImageUrl() != null) p.setImageUrl(req.getImageUrl());
        if (req.getCategoryId() != null) {
            Category cat = categoryRepository.findById(req.getCategoryId())
                    .orElseThrow(() -> new RuntimeException("Category not found"));
            p.setCategory(cat);
        }
        return ProductDto.from(productRepository.save(p));
    }

    @Transactional
    public void delete(Long id, User caller) {
        Product p = findOrThrow(id);
        if (caller.getRole() != User.Role.ADMIN && !p.getSeller().getId().equals(caller.getId())) {
            throw new RuntimeException("Not authorized");
        }
        productRepository.delete(p);
    }

    public List<ProductDto> getSellerProducts(User seller) {
        return productRepository.findBySeller(seller).stream()
                .map(ProductDto::from).collect(Collectors.toList());
    }

    public Product findOrThrow(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
    }

    @Transactional
    public void updateRating(Product product, double newRating, int reviewCount) {
        product.setRating(newRating);
        product.setReviewCount(reviewCount);
        productRepository.save(product);
    }
}
