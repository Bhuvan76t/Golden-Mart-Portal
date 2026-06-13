package com.goldenmart.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor
public class ProductRequest {
    @NotBlank
    private String name;
    private String description;
    @NotNull @Positive
    private Double price;
    @NotNull @Min(0)
    private Integer stock;
    private String imageUrl;
    @NotNull
    private Long categoryId;
}
