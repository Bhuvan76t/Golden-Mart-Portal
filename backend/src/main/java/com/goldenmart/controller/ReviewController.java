package com.goldenmart.controller;

import com.goldenmart.dto.*;
import com.goldenmart.model.User;
import com.goldenmart.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;
    private final AuthService authService;

    @GetMapping
    public ResponseEntity<List<ReviewDto>> list(@RequestParam Long productId) {
        return ResponseEntity.ok(reviewService.getForProduct(productId));
    }

    @PostMapping
    public ResponseEntity<ReviewDto> create(@Valid @RequestBody ReviewRequest req,
                                             @AuthenticationPrincipal UserDetails ud) {
        User user = authService.getByEmail(ud.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(reviewService.createReview(user, req));
    }
}
