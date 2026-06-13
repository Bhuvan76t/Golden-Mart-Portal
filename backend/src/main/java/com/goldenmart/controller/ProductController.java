package com.goldenmart.controller;

import com.goldenmart.dto.*;
import com.goldenmart.model.User;
import com.goldenmart.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final AuthService authService;

    @GetMapping
    public ResponseEntity<ProductPage> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String sortBy,
            @RequestParam(required = false) String sortDir,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(productService.listProducts(search, categoryId, sortBy, sortDir, page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductDto> get(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getById(id));
    }

    @PostMapping
    public ResponseEntity<ProductDto> create(@RequestBody ProductRequest req,
                                              @AuthenticationPrincipal UserDetails userDetails) {
        User user = authService.getByEmail(userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.create(req, user));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductDto> update(@PathVariable Long id,
                                              @RequestBody ProductRequest req,
                                              @AuthenticationPrincipal UserDetails userDetails) {
        User user = authService.getByEmail(userDetails.getUsername());
        return ResponseEntity.ok(productService.update(id, req, user));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id,
                                        @AuthenticationPrincipal UserDetails userDetails) {
        User user = authService.getByEmail(userDetails.getUsername());
        productService.delete(id, user);
        return ResponseEntity.noContent().build();
    }
}
