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
@RequestMapping("/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final AuthService authService;

    @GetMapping
    public ResponseEntity<List<OrderDto>> list(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(orderService.getUserOrders(user(ud)));
    }

    @PostMapping
    public ResponseEntity<OrderDto> placeOrder(@Valid @RequestBody OrderRequest req,
                                                @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.placeOrder(user(ud), req));
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderDto> get(@PathVariable Long id,
                                         @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(orderService.getById(id, user(ud)));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<OrderDto> cancel(@PathVariable Long id,
                                            @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(orderService.cancelOrder(id, user(ud)));
    }

    private User user(UserDetails ud) {
        return authService.getByEmail(ud.getUsername());
    }
}
