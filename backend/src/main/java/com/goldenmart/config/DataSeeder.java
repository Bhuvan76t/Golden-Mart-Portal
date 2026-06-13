package com.goldenmart.config;

import com.goldenmart.model.*;
import com.goldenmart.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedCategories();
        seedUsers();
        seedProducts();
    }

    private void seedCategories() {
        if (categoryRepository.count() > 0) return;
        List<Category> cats = List.of(
            Category.builder().name("Electronics").description("Phones, laptops, gadgets").build(),
            Category.builder().name("Fashion").description("Clothing, shoes, accessories").build(),
            Category.builder().name("Books").description("Academic and leisure reading").build(),
            Category.builder().name("Home & Kitchen").description("Furniture and kitchenware").build(),
            Category.builder().name("Sports").description("Sports and fitness equipment").build(),
            Category.builder().name("Beauty").description("Skincare and cosmetics").build(),
            Category.builder().name("Toys").description("Toys and games").build(),
            Category.builder().name("Stationery").description("Office and school supplies").build()
        );
        categoryRepository.saveAll(cats);
    }

    private void seedUsers() {
        if (userRepository.count() > 0) return;
        userRepository.saveAll(List.of(
            User.builder().email("admin@goldenmart.com").password(passwordEncoder.encode("admin123")).name("Admin User").role(User.Role.ADMIN).phone("9999999999").build(),
            User.builder().email("seller@goldenmart.com").password(passwordEncoder.encode("seller123")).name("Demo Seller").role(User.Role.SELLER).phone("8888888888").build(),
            User.builder().email("user@goldenmart.com").password(passwordEncoder.encode("user1234")).name("Demo User").role(User.Role.USER).phone("7777777777").build()
        ));
    }

    private void seedProducts() {
        if (productRepository.count() > 0) return;
        User seller = userRepository.findByEmail("seller@goldenmart.com").orElse(null);
        if (seller == null) return;

        List<Category> cats = categoryRepository.findAll();
        if (cats.isEmpty()) return;

        Category electronics = cats.stream().filter(c -> c.getName().equals("Electronics")).findFirst().orElse(cats.get(0));
        Category fashion = cats.stream().filter(c -> c.getName().equals("Fashion")).findFirst().orElse(cats.get(0));
        Category books = cats.stream().filter(c -> c.getName().equals("Books")).findFirst().orElse(cats.get(0));
        Category home = cats.stream().filter(c -> c.getName().equals("Home & Kitchen")).findFirst().orElse(cats.get(0));
        Category sports = cats.stream().filter(c -> c.getName().equals("Sports")).findFirst().orElse(cats.get(0));
        Category beauty = cats.stream().filter(c -> c.getName().equals("Beauty")).findFirst().orElse(cats.get(0));

        productRepository.saveAll(List.of(
            Product.builder().name("Wireless Bluetooth Earbuds").description("Premium sound quality with 30hr battery life, noise cancellation, and IPX5 water resistance.").price(1499.0).stock(50).imageUrl("https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400").category(electronics).seller(seller).rating(4.5).reviewCount(128).build(),
            Product.builder().name("Smartphone 5G Pro").description("6.7 inch AMOLED display, 108MP camera, 5000mAh battery, 5G connectivity.").price(24999.0).stock(20).imageUrl("https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400").category(electronics).seller(seller).rating(4.3).reviewCount(89).build(),
            Product.builder().name("Laptop Ultra Slim").description("Intel Core i7, 16GB RAM, 512GB SSD, 14-inch FHD display, 10hr battery.").price(54999.0).stock(15).imageUrl("https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400").category(electronics).seller(seller).rating(4.6).reviewCount(56).build(),
            Product.builder().name("Men's Cotton Kurta").description("Premium cotton fabric, traditional design, available in multiple colors. Machine washable.").price(899.0).stock(100).imageUrl("https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400").category(fashion).seller(seller).rating(4.2).reviewCount(45).build(),
            Product.builder().name("Women's Ethnic Saree").description("Banarasi silk saree with zari work. Perfect for festivals and occasions.").price(3499.0).stock(30).imageUrl("https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400").category(fashion).seller(seller).rating(4.7).reviewCount(67).build(),
            Product.builder().name("Data Structures & Algorithms").description("Comprehensive guide to DSA with examples in Java and Python. Ideal for interviews.").price(549.0).stock(200).imageUrl("https://images.unsplash.com/photo-1589998059171-988d887df646?w=400").category(books).seller(seller).rating(4.8).reviewCount(234).build(),
            Product.builder().name("Engineering Mathematics Vol 1").description("Complete reference for B.Tech first year. Covers calculus, matrices, and transforms.").price(349.0).stock(150).imageUrl("https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400").category(books).seller(seller).rating(4.1).reviewCount(78).build(),
            Product.builder().name("Non-Stick Cookware Set").description("5-piece ceramic non-stick set. Oven safe to 400°F, dishwasher safe, PFOA-free.").price(2199.0).stock(40).imageUrl("https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=400").category(home).seller(seller).rating(4.4).reviewCount(91).build(),
            Product.builder().name("Yoga Mat Premium").description("6mm thick, non-slip, eco-friendly TPE material. Includes carrying strap.").price(799.0).stock(75).imageUrl("https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400").category(sports).seller(seller).rating(4.6).reviewCount(112).build(),
            Product.builder().name("Face Moisturizer SPF30").description("Lightweight daily moisturizer with SPF30 protection. Suitable for all skin types.").price(449.0).stock(120).imageUrl("https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400").category(beauty).seller(seller).rating(4.3).reviewCount(156).build(),
            Product.builder().name("Smart Watch Fitness Band").description("Heart rate monitor, SpO2, sleep tracking, 7-day battery, water resistant.").price(3999.0).stock(35).imageUrl("https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=400").category(electronics).seller(seller).rating(4.2).reviewCount(73).build(),
            Product.builder().name("Dumbbell Set 10kg").description("Adjustable rubber-coated dumbbells. Ideal for home gym workouts.").price(1799.0).stock(25).imageUrl("https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400").category(sports).seller(seller).rating(4.5).reviewCount(38).build()
        ));
    }
}
