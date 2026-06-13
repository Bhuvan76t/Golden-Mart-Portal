package com.goldenmart.dto;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ProductPage {
    private List<ProductDto> content;
    private long totalElements;
    private int totalPages;
    private int number;
    private int size;
}
