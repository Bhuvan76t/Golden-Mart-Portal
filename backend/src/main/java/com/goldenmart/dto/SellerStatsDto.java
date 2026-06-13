package com.goldenmart.dto;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SellerStatsDto {
    private long totalProducts;
    private long totalOrders;
    private Double totalRevenue;
    private Double averageRating;
}
