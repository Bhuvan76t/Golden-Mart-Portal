package com.goldenmart.dto;

import com.goldenmart.model.Order;
import lombok.*;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class OrderDto {
    private Long id;
    private List<OrderItemDto> items;
    private Double total;
    private String status;
    private String paymentMethod;
    private String paymentStatus;
    private String street;
    private String city;
    private String state;
    private String pincode;
    private String phone;
    private String createdAt;
    private String updatedAt;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class OrderItemDto {
        private Long productId;
        private String productName;
        private Double price;
        private Integer quantity;
        private String imageUrl;
    }

    public static OrderDto from(Order o) {
        return OrderDto.builder()
                .id(o.getId())
                .items(o.getItems().stream().map(i -> OrderItemDto.builder()
                        .productId(i.getProductId())
                        .productName(i.getProductName())
                        .price(i.getPrice())
                        .quantity(i.getQuantity())
                        .imageUrl(i.getImageUrl())
                        .build()).collect(Collectors.toList()))
                .total(o.getTotal())
                .status(o.getStatus().name())
                .paymentMethod(o.getPaymentMethod().name())
                .paymentStatus(o.getPaymentStatus().name())
                .street(o.getStreet())
                .city(o.getCity())
                .state(o.getState())
                .pincode(o.getPincode())
                .phone(o.getPhone())
                .createdAt(o.getCreatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME))
                .updatedAt(o.getUpdatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME))
                .build();
    }
}
