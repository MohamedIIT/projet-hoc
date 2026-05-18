package com.smartlocation.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@AllArgsConstructor
@Builder
public class AuthResponse {

    private String token;
    private String fullName;
    private String email;
    private String role;
    private Long userId;
}
