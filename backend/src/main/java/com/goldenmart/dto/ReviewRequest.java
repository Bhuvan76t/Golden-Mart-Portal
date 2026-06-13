package com.goldenmart.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor
public class ReviewRequest {
    @NotNull
    private Long productId;
    @NotNull @Min(1) @Max(5)
    private Integer rating;
    private String comment;
}
