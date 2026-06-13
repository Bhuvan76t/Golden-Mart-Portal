package com.goldenmart.repository;

import com.goldenmart.model.Order;
import com.goldenmart.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserOrderByCreatedAtDesc(User user);

    @Query("SELECT COALESCE(SUM(o.total), 0) FROM Order o WHERE o.status != :status")
    Double sumTotalRevenue(@Param("status") Order.OrderStatus status);

    long countByStatus(Order.OrderStatus status);

    List<Order> findTop10ByOrderByCreatedAtDesc();
}
