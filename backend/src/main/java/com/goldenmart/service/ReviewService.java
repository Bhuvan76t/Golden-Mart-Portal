package com.goldenmart.service;

import com.goldenmart.dto.*;
import com.goldenmart.model.*;
import com.goldenmart.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final ProductService productService;

    @Transactional(readOnly = true)
    public List<ReviewDto> getForProduct(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        return reviewRepository.findByProductOrderByCreatedAtDesc(product).stream()
                .map(ReviewDto::from).collect(Collectors.toList());
    }

    public ReviewDto createReview(User user, ReviewRequest req) {
        Product product = productRepository.findById(req.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        if (reviewRepository.findByUserAndProduct(user, product).isPresent()) {
            throw new RuntimeException("You have already reviewed this product");
        }

        Review review = Review.builder()
                .user(user)
                .product(product)
                .rating(req.getRating())
                .comment(req.getComment())
                .build();
        review = reviewRepository.save(review);

        List<Review> allReviews = reviewRepository.findByProductOrderByCreatedAtDesc(product);
        double avg = allReviews.stream().mapToInt(Review::getRating).average().orElse(0);
        productService.updateRating(product, Math.round(avg * 10.0) / 10.0, allReviews.size());

        return ReviewDto.from(review);
    }
}
