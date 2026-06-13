package com.goldenmart.service;

import com.goldenmart.dto.*;
import com.goldenmart.model.Order;
import com.goldenmart.model.User;
import com.goldenmart.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final ReviewRepository reviewRepository;

    public AdminStatsDto getStats() {
        return AdminStatsDto.builder()
                .totalUsers(userRepository.countByRole(User.Role.USER))
                .totalSellers(userRepository.countByRole(User.Role.SELLER))
                .totalOrders(orderRepository.count())
                .totalProducts(productRepository.count())
                .totalRevenue(orZero(orderRepository.sumTotalRevenue(Order.OrderStatus.CANCELLED)))
                .pendingOrders(orderRepository.countByStatus(Order.OrderStatus.PENDING))
                .recentOrders(orderRepository.findTop10ByOrderByCreatedAtDesc().stream()
                        .map(OrderDto::from).collect(Collectors.toList()))
                .build();
    }

    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(UserDto::from).collect(Collectors.toList());
    }

    public SellerStatsDto getSellerStats(User seller) {
        long total = productRepository.countBySeller(seller);
        Double revenue = productRepository.sumRevenueBySeller(seller);
        Double avgRating = reviewRepository.avgRatingBySeller(seller);
        return SellerStatsDto.builder()
                .totalProducts(total)
                .totalOrders(0L)
                .totalRevenue(orZero(revenue))
                .averageRating(orZero(avgRating))
                .build();
    }

    private Double orZero(Double v) {
        return v == null ? 0.0 : v;
    }
}
