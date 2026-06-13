package com.goldenmart.dto;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class WishlistDto {
    private List<WishlistItemDto> items;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class WishlistItemDto {
        private Long productId;
        private String productName;
        private Double price;
        private String imageUrl;
        private Integer stock;
        private Double rating;
    }
}
