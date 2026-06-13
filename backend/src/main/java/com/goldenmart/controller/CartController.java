package com.goldenmart.controller;

import com.goldenmart.dto.*;
import com.goldenmart.model.User;
import com.goldenmart.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;
    private final AuthService authService;

    @GetMapping
    public ResponseEntity<CartDto> getCart(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(cartService.getCart(user(ud)));
    }

    @PostMapping("/items")
    public ResponseEntity<CartDto> addToCart(@RequestBody CartItemRequest req,
                                              @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(cartService.addToCart(user(ud), req));
    }

    @PutMapping("/items/{productId}")
    public ResponseEntity<CartDto> updateItem(@PathVariable Long productId,
                                               @RequestBody CartItemRequest req,
                                               @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(cartService.updateItem(user(ud), productId, req.getQuantity()));
    }

    @DeleteMapping("/items/{productId}")
    public ResponseEntity<CartDto> removeItem(@PathVariable Long productId,
                                               @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(cartService.removeItem(user(ud), productId));
    }

    @PostMapping("/save-for-later/{productId}")
    public ResponseEntity<CartDto> saveForLater(@PathVariable Long productId,
                                                 @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(cartService.saveForLater(user(ud), productId));
    }

    private User user(UserDetails ud) {
        return authService.getByEmail(ud.getUsername());
    }
}
