package com.goldenmart.repository;

import com.goldenmart.model.Product;
import com.goldenmart.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    @Query("SELECT p FROM Product p WHERE " +
           "(:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(p.description) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "AND (:categoryId IS NULL OR p.category.id = :categoryId)")
    Page<Product> findWithFilters(@Param("search") String search,
                                   @Param("categoryId") Long categoryId,
                                   Pageable pageable);

    List<Product> findBySeller(User seller);

    @Query("SELECT COUNT(p) FROM Product p WHERE p.seller = :seller")
    long countBySeller(@Param("seller") User seller);

    @Query("SELECT SUM(oi.price * oi.quantity) FROM OrderItem oi WHERE oi.productId IN " +
           "(SELECT p.id FROM Product p WHERE p.seller = :seller)")
    Double sumRevenueBySeller(@Param("seller") User seller);
}
