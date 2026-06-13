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
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final WishlistItemRepository wishlistItemRepository;
    private final ProductRepository productRepository;

    public CartDto getCart(User user) {
        List<CartItem> items = cartItemRepository.findByUser(user);
        return buildCartDto(items);
    }

    public CartDto addToCart(User user, CartItemRequest req) {
        Product product = productRepository.findById(req.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));
        CartItem existing = cartItemRepository.findByUserAndProduct(user, product).orElse(null);
        if (existing != null) {
            existing.setQuantity(existing.getQuantity() + req.getQuantity());
            cartItemRepository.save(existing);
        } else {
            CartItem item = CartItem.builder()
                    .user(user)
                    .product(product)
                    .quantity(req.getQuantity())
                    .build();
            cartItemRepository.save(item);
        }
        return getCart(user);
    }

    public CartDto updateItem(User user, Long productId, int quantity) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        CartItem item = cartItemRepository.findByUserAndProduct(user, product)
                .orElseThrow(() -> new RuntimeException("Item not in cart"));
        if (quantity <= 0) {
            cartItemRepository.delete(item);
        } else {
            item.setQuantity(quantity);
            cartItemRepository.save(item);
        }
        return getCart(user);
    }

    public CartDto removeItem(User user, Long productId) {
        Product product = productRepository.findById(productId).orElse(null);
        if (product != null) {
            cartItemRepository.findByUserAndProduct(user, product)
                    .ifPresent(cartItemRepository::delete);
        }
        return getCart(user);
    }

    public CartDto saveForLater(User user, Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        CartItem item = cartItemRepository.findByUserAndProduct(user, product)
                .orElseThrow(() -> new RuntimeException("Item not in cart"));
        if (!wishlistItemRepository.existsByUserAndProduct(user, product)) {
            WishlistItem wi = WishlistItem.builder().user(user).product(product).build();
            wishlistItemRepository.save(wi);
        }
        cartItemRepository.delete(item);
        return getCart(user);
    }

    public void clearCart(User user) {
        cartItemRepository.deleteAllByUser(user);
    }

    private CartDto buildCartDto(List<CartItem> items) {
        List<CartDto.CartItemDto> dtos = items.stream().map(i -> CartDto.CartItemDto.builder()
                .productId(i.getProduct().getId())
                .productName(i.getProduct().getName())
                .price(i.getProduct().getPrice())
                .quantity(i.getQuantity())
                .imageUrl(i.getProduct().getImageUrl())
                .stock(i.getProduct().getStock())
                .build()).collect(Collectors.toList());
        double total = dtos.stream().mapToDouble(d -> d.getPrice() * d.getQuantity()).sum();
        int count = dtos.stream().mapToInt(CartDto.CartItemDto::getQuantity).sum();
        return CartDto.builder().items(dtos).total(total).itemCount(count).build();
    }
}
