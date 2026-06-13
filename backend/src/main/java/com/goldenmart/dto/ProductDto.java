package com.goldenmart.dto;

import com.goldenmart.model.Product;
import lombok.*;
import java.time.format.DateTimeFormatter;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ProductDto {
    private Long id;
    private String name;
    private String description;
    private Double price;
    private Integer stock;
    private String imageUrl;
    private Long categoryId;
    private String categoryName;
    private Long sellerId;
    private String sellerName;
    private Double rating;
    private Integer reviewCount;
    private String createdAt;

    public static ProductDto from(Product p) {
        return ProductDto.builder()
                .id(p.getId())
                .name(p.getName())
                .description(p.getDescription())
                .price(p.getPrice())
                .stock(p.getStock())
                .imageUrl(p.getImageUrl())
                .categoryId(p.getCategory().getId())
                .categoryName(p.getCategory().getName())
                .sellerId(p.getSeller().getId())
                .sellerName(p.getSeller().getName())
                .rating(p.getRating())
                .reviewCount(p.getReviewCount())
                .createdAt(p.getCreatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME))
                .build();
    }
}
