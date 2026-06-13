package com.goldenmart.dto;

import com.goldenmart.model.User;
import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class UserDto {
    private Long id;
    private String email;
    private String name;
    private String role;
    private String phone;
    private String address;

    public static UserDto from(User u) {
        return UserDto.builder()
                .id(u.getId())
                .email(u.getEmail())
                .name(u.getName())
                .role(u.getRole().name())
                .phone(u.getPhone())
                .address(u.getAddress())
                .build();
    }
}
