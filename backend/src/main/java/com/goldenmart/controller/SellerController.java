package com.goldenmart.controller;

import com.goldenmart.dto.*;
import com.goldenmart.model.User;
import com.goldenmart.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/seller")
@RequiredArgsConstructor
public class SellerController {

    private final ProductService productService;
    private final AdminService adminService;
    private final AuthService authService;

    @GetMapping("/products")
    public ResponseEntity<List<ProductDto>> myProducts(@AuthenticationPrincipal UserDetails ud) {
        User user = authService.getByEmail(ud.getUsername());
        return ResponseEntity.ok(productService.getSellerProducts(user));
    }

    @GetMapping("/stats")
    public ResponseEntity<SellerStatsDto> stats(@AuthenticationPrincipal UserDetails ud) {
        User user = authService.getByEmail(ud.getUsername());
        return ResponseEntity.ok(adminService.getSellerStats(user));
    }
}
