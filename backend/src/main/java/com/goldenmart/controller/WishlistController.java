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
@RequestMapping("/wishlist")
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistService wishlistService;
    private final AuthService authService;

    @GetMapping
    public ResponseEntity<WishlistDto> getWishlist(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(wishlistService.getWishlist(user(ud)));
    }

    @PostMapping("/items")
    public ResponseEntity<WishlistDto> addToWishlist(@RequestBody WishlistItemRequest req,
                                                      @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(wishlistService.addToWishlist(user(ud), req.getProductId()));
    }

    @DeleteMapping("/items/{productId}")
    public ResponseEntity<WishlistDto> removeFromWishlist(@PathVariable Long productId,
                                                           @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(wishlistService.removeFromWishlist(user(ud), productId));
    }

    @PostMapping("/items/{productId}/move-to-cart")
    public ResponseEntity<WishlistDto> moveToCart(@PathVariable Long productId,
                                                   @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(wishlistService.moveToCart(user(ud), productId));
    }

    private User user(UserDetails ud) {
        return authService.getByEmail(ud.getUsername());
    }
}

class WishlistItemRequest {
    private Long productId;
    public Long getProductId() { return productId; }
    public void setProductId(Long productId) { this.productId = productId; }
}
