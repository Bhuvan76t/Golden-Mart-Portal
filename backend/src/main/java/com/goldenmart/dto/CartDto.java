package com.goldenmart.dto;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CartDto {
    private List<CartItemDto> items;
    private Double total;
    private Integer itemCount;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class CartItemDto {
        private Long productId;
        private String productName;
        private Double price;
        private Integer quantity;
        private String imageUrl;
        private Integer stock;
    }
}
