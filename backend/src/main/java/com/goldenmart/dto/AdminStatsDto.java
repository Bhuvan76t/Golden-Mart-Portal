package com.goldenmart.dto;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AdminStatsDto {
    private long totalUsers;
    private long totalOrders;
    private long totalProducts;
    private Double totalRevenue;
    private long pendingOrders;
    private long totalSellers;
    private List<OrderDto> recentOrders;
}
