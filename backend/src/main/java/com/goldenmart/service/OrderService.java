package com.goldenmart.service;

import com.goldenmart.dto.*;
import com.goldenmart.model.*;
import com.goldenmart.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;

    public OrderDto placeOrder(User user, OrderRequest req) {
        List<CartItem> cartItems = cartItemRepository.findByUser(user);
        if (cartItems.isEmpty()) throw new RuntimeException("Cart is empty");

        Order.PaymentMethod method = Order.PaymentMethod.valueOf(req.getPaymentMethod().toUpperCase());
        List<OrderItem> orderItems = cartItems.stream().map(ci -> OrderItem.builder()
                .productId(ci.getProduct().getId())
                .productName(ci.getProduct().getName())
                .price(ci.getProduct().getPrice())
                .quantity(ci.getQuantity())
                .imageUrl(ci.getProduct().getImageUrl())
                .build()).collect(Collectors.toList());

        double total = orderItems.stream().mapToDouble(i -> i.getPrice() * i.getQuantity()).sum();

        Order order = Order.builder()
                .user(user)
                .items(orderItems)
                .total(total)
                .paymentMethod(method)
                .paymentStatus(method == Order.PaymentMethod.COD ? Order.PaymentStatus.PENDING : Order.PaymentStatus.PAID)
                .status(Order.OrderStatus.CONFIRMED)
                .street(req.getStreet())
                .city(req.getCity())
                .state(req.getState())
                .pincode(req.getPincode())
                .phone(req.getPhone())
                .build();

        orderItems.forEach(i -> i.setOrder(order));
        Order saved = orderRepository.save(order);
        cartItemRepository.deleteAllByUser(user);
        return OrderDto.from(saved);
    }

    @Transactional(readOnly = true)
    public List<OrderDto> getUserOrders(User user) {
        return orderRepository.findByUserOrderByCreatedAtDesc(user).stream()
                .map(OrderDto::from).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public OrderDto getById(Long id, User user) {
        Order order = findOrThrow(id);
        if (user.getRole() != User.Role.ADMIN && !order.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Not authorized");
        }
        return OrderDto.from(order);
    }

    public OrderDto cancelOrder(Long id, User user) {
        Order order = findOrThrow(id);
        if (user.getRole() != User.Role.ADMIN && !order.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Not authorized");
        }
        if (order.getStatus() == Order.OrderStatus.DELIVERED || order.getStatus() == Order.OrderStatus.CANCELLED) {
            throw new RuntimeException("Cannot cancel this order");
        }
        order.setStatus(Order.OrderStatus.CANCELLED);
        order.setUpdatedAt(LocalDateTime.now());
        if (order.getPaymentStatus() == Order.PaymentStatus.PAID) {
            order.setPaymentStatus(Order.PaymentStatus.REFUNDED);
        }
        return OrderDto.from(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderDto> getAllOrders() {
        return orderRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream()
                .map(OrderDto::from).collect(Collectors.toList());
    }

    private Order findOrThrow(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
    }
}
