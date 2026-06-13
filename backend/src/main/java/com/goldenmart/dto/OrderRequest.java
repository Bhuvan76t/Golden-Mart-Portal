package com.goldenmart.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor
public class OrderRequest {
    @NotBlank
    private String paymentMethod;
    private String upiId;
    @NotBlank
    private String street;
    @NotBlank
    private String city;
    @NotBlank
    private String state;
    @NotBlank
    private String pincode;
    @NotBlank
    private String phone;
}
