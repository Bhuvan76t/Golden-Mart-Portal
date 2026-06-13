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
public class WishlistService {

    private final WishlistItemRepository wishlistItemRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;

    public WishlistDto getWishlist(User user) {
        List<WishlistItem> items = wishlistItemRepository.findByUser(user);
        return buildDto(items);
    }

    public WishlistDto addToWishlist(User user, Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        if (!wishlistItemRepository.existsByUserAndProduct(user, product)) {
            WishlistItem wi = WishlistItem.builder().user(user).product(product).build();
            wishlistItemRepository.save(wi);
        }
        return getWishlist(user);
    }

    public WishlistDto removeFromWishlist(User user, Long productId) {
        Product product = productRepository.findById(productId).orElse(null);
        if (product != null) {
            wishlistItemRepository.findByUserAndProduct(user, product)
                    .ifPresent(wishlistItemRepository::delete);
        }
        return getWishlist(user);
    }

    public WishlistDto moveToCart(User user, Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        WishlistItem wi = wishlistItemRepository.findByUserAndProduct(user, product)
                .orElseThrow(() -> new RuntimeException("Item not in wishlist"));
        CartItem existing = cartItemRepository.findByUserAndProduct(user, product).orElse(null);
        if (existing != null) {
            existing.setQuantity(existing.getQuantity() + 1);
            cartItemRepository.save(existing);
        } else {
            CartItem ci = CartItem.builder().user(user).product(product).quantity(1).build();
            cartItemRepository.save(ci);
        }
        wishlistItemRepository.delete(wi);
        return getWishlist(user);
    }

    private WishlistDto buildDto(List<WishlistItem> items) {
        List<WishlistDto.WishlistItemDto> dtos = items.stream().map(i -> WishlistDto.WishlistItemDto.builder()
                .productId(i.getProduct().getId())
                .productName(i.getProduct().getName())
                .price(i.getProduct().getPrice())
                .imageUrl(i.getProduct().getImageUrl())
                .stock(i.getProduct().getStock())
                .rating(i.getProduct().getRating())
                .build()).collect(Collectors.toList());
        return WishlistDto.builder().items(dtos).build();
    }
}
