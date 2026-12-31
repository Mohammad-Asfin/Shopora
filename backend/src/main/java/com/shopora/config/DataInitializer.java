package com.shopora.config;

import com.shopora.entity.*;
import com.shopora.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Date;
import java.util.List;

/**
 * Idempotent local/dev/test database seeder.
 * Strictly disabled in production profiles and gated by shopora.seed.enabled=true.
 * Matches Shopora's existing local mock catalog, local /images/... assets, and sample orders.
 */
@Component
@Profile({"local", "dev", "test"})
@ConditionalOnProperty(name = "shopora.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private AddressRepository addressRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Value("${shopora.admin.email:admin@shopora.com}")
    private String adminEmail;

    @Value("${shopora.admin.password:Admin@Shopora123}")
    private String adminPassword;

    @Value("${shopora.admin.name:Admin Shopora}")
    private String adminName;

    @Override
    @Transactional
    public void run(String... args) {
        seedUsers();
        seedCategories();
        seedProducts();
        seedSampleAddresses();
        seedSampleOrders();
    }

    private void seedUsers() {
        String normalizedAdminEmail = adminEmail.toLowerCase().trim();
        if (!userRepository.existsByEmail(normalizedAdminEmail)) {
            User admin = User.builder()
                    .fullName(adminName)
                    .email(normalizedAdminEmail)
                    .password(passwordEncoder.encode(adminPassword))
                    .phone("+91 9876543210")
                    .role(Role.ROLE_ADMIN)
                    .active(true)
                    .build();
            userRepository.save(admin);
            log.info("Seeded local/dev admin account: {}", normalizedAdminEmail);
        }

        String demoCustomerEmail = "john@example.com";
        if (!userRepository.existsByEmail(demoCustomerEmail)) {
            User customer = User.builder()
                    .fullName("John Doe")
                    .email(demoCustomerEmail)
                    .password(passwordEncoder.encode("Password123!"))
                    .phone("+91 9876543210")
                    .role(Role.ROLE_USER)
                    .active(true)
                    .build();
            userRepository.save(customer);
            log.info("Seeded local/dev customer account: {}", demoCustomerEmail);
        }
    }

    private void seedCategories() {
        List<SeedCategory> definitions = Arrays.asList(
                new SeedCategory("Electronics", "electronics", "Smartphone", "Gadgets, phones, audio, laptops & accessories", "/images/categories/electronics.svg"),
                new SeedCategory("Fashion", "fashion", "Shirt", "Men, women, footwear & trending apparel", "/images/categories/fashion.svg"),
                new SeedCategory("Home & Living", "home-living", "Home", "Decor, furniture, kitchenware & essentials", "/images/categories/home-living.svg"),
                new SeedCategory("Beauty", "beauty", "Sparkles", "Skincare, makeup, fragrance & personal care", "/images/categories/beauty.svg"),
                new SeedCategory("Sports", "sports", "Activity", "Fitness gear, activewear & outdoor equipment", "/images/categories/sports.svg"),
                new SeedCategory("Books", "books", "BookOpen", "Best sellers, fiction, academic & self-help", "/images/categories/books.svg"),
                new SeedCategory("Toys", "toys", "Smile", "Games, educational toys, puzzles & hobbies", "/images/categories/toys.svg"),
                new SeedCategory("Automotive", "automotive", "Car", "Car accessories, bike care & maintenance", "/images/categories/automotive.svg"),
                new SeedCategory("Smartphones", "smartphones", "Smartphone", "Latest 5G smartphones and flagship devices", "/images/categories/smartphones.svg"),
                new SeedCategory("Laptops", "laptops", "Laptop", "Work, study and creator laptops", "/images/categories/laptops.svg"),
                new SeedCategory("Headphones", "headphones", "Headphones", "Wireless headphones and earbuds", "/images/categories/headphones.svg"),
                new SeedCategory("Smart Watches", "smart-watches", "Watch", "Wearables, health trackers and smartwatches", "/images/categories/smart-watches.svg"),
                new SeedCategory("Tablets", "tablets", "Tablet", "Portable tablets and digital canvases", "/images/categories/tablets.svg")
        );

        int inserted = 0;
        for (SeedCategory def : definitions) {
            if (!categoryRepository.existsBySlug(def.slug())) {
                categoryRepository.save(Category.builder()
                        .name(def.name())
                        .slug(def.slug())
                        .icon(def.icon())
                        .description(def.description())
                        .imageUrl(def.imageUrl())
                        .active(true)
                        .build());
                inserted++;
            }
        }
        if (inserted > 0) {
            log.info("Seeded {} new categories (total: {})", inserted, categoryRepository.count());
        }
    }

    private void seedProducts() {
        Category electronics = categoryRepository.findBySlug("electronics").orElse(null);
        Category fashion = categoryRepository.findBySlug("fashion").orElse(null);

        List<SeedProduct> definitions = Arrays.asList(
                new SeedProduct("Apple iPhone 15 (128GB)", "apple-iphone-15-128gb", "Apple",
                        "iPhone 15 brings you dynamic island, a 48MP main camera and all-day battery life. A perfect blend of power and elegance.",
                        "69999.00", "82900.00", 15, electronics, 4.5, 1200, 24, 3, true, true, "/images/products/apple-iphone-15-128gb-1.png"),
                new SeedProduct("Samsung Galaxy S24 128GB", "samsung-galaxy-s24-128gb", "Samsung",
                        "Galaxy AI is here. Search like never before, get real-time voice translation on calls, and format your notes effortlessly.",
                        "79999.00", "89999.00", 14, electronics, 4.4, 890, 18, 5, true, false, "/images/products/samsung-galaxy-s24-128gb-1.png"),
                new SeedProduct("OnePlus 12R 128GB", "oneplus-12r-128gb", "OnePlus",
                        "Smooth Beyond Belief. Powered by Snapdragon 8 Gen 2 with 100W SUPERVOOC charging and stunning 4th Gen LTPO 120Hz display.",
                        "39999.00", "45999.00", 12, electronics, 4.3, 650, 15, 4, true, false, "/images/products/oneplus-12r-128gb-1.png"),
                new SeedProduct("Xiaomi 14 128GB", "xiaomi-14-128gb", "Xiaomi",
                        "Co-engineered with Leica. Next-generation optical lens and ultra-fast Snapdragon 8 Gen 3 chipset for mobile photography mastery.",
                        "62999.00", "73999.00", 15, electronics, 4.3, 420, 12, 3, true, false, "/images/products/xiaomi-14-128gb-1.png"),
                new SeedProduct("Nothing Phone (2a) 128GB", "nothing-phone-2a-128gb", "Nothing",
                        "Iconic transparent design with the Glyph Interface. Custom Dimensity 7200 Pro chipset co-engineered with MediaTek.",
                        "23999.00", "27999.00", 15, electronics, 4.2, 780, 20, 6, true, false, "/images/products/nothing-phone-2a-128gb-1.png"),
                new SeedProduct("Google Pixel 8 128GB", "google-pixel-8-128gb", "Google",
                        "The helpful phone engineered by Google. Pixel 8 has a stunning Actua display, Google Tensor G3, and advanced AI photo features.",
                        "57999.00", "66999.00", 13, electronics, 4.4, 510, 10, 3, true, false, "/images/products/google-pixel-8-128gb-1.png"),
                new SeedProduct("Dell Inspiron 15", "dell-inspiron-15", "Dell",
                        "15.6-inch FHD laptop equipped with Intel Core 13th Gen processor, sleek narrow borders, ergonomic lift hinge, and fast SSD storage.",
                        "56999.00", "64900.00", 12, electronics, 4.3, 1100, 8, 5, true, true, "/images/products/dell-inspiron-15-1.png"),
                new SeedProduct("Sony WH-1000XM5", "sony-wh-1000xm5", "Sony",
                        "Industry-leading noise canceling with two processors and 8 microphones. Magnificent sound, ultra-clear hands-free calling, and 30hr battery.",
                        "29999.00", "39999.00", 25, electronics, 4.6, 1300, 14, 2, true, true, "/images/products/sony-wh-1000xm5-1.png"),
                new SeedProduct("Nike Air Max 270", "nike-air-max-270", "Nike",
                        "Boasting Nike's biggest heel Air unit yet, the Nike Air Max 270 delivers unrivaled, all-day comfort with a sleek, running-inspired look.",
                        "8999.00", "10999.00", 18, fashion, 4.4, 1100, 16, 4, true, true, "/images/products/nike-air-max-270-1.png"),
                new SeedProduct("Apple iPad Air 11-inch (M2)", "apple-ipad-air-11-m2", "Apple",
                        "Supercharged by Apple M2 chip with Liquid Retina display, landscape front camera, and ultra-fast Wi-Fi 6E.",
                        "59900.00", "64900.00", 8, electronics, 4.7, 340, 9, 2, false, false, "/images/products/apple-ipad-air-11-1.png"),
                new SeedProduct("Samsung Galaxy Watch 6", "samsung-galaxy-watch-6", "Samsung",
                        "Start your everyday wellness journey with 20% larger display, sleep coaching, personalized heart rate zones, and Sapphire Crystal glass.",
                        "19999.00", "29999.00", 33, electronics, 4.5, 620, 11, 3, false, false, "/images/products/samsung-galaxy-watch-6-1.png"),
                new SeedProduct("Apple MacBook Air M2", "apple-macbook-air-m2", "Apple",
                        "Incredibly thin and fast MacBook Air with Apple M2 chip, silent fanless design, up to 18 hours battery life, and 13.6-inch Liquid Retina display.",
                        "89990.00", "99900.00", 10, electronics, 4.8, 950, 3, 5, true, false, "/images/products/apple-macbook-air-m2-1.png"),
                new SeedProduct("boAt Airdopes 141", "boat-airdopes-141", "boAt",
                        "True Wireless Earbuds with 42H Playtime, Beast Mode low latency for gaming, ENx Tech quad mics, and ASAP Charge (5 min = 75 min).",
                        "1299.00", "4490.00", 71, electronics, 4.1, 3500, 40, 10, false, true, "/images/products/boat-airdopes-141-1.png")
        );

        int inserted = 0;
        for (SeedProduct def : definitions) {
            if (!productRepository.existsBySlugIgnoreCase(def.slug())) {
                Product p = Product.builder()
                        .name(def.name())
                        .description(def.description())
                        .brand(def.brand())
                        .price(new BigDecimal(def.price()))
                        .originalPrice(new BigDecimal(def.originalPrice()))
                        .discountPercent(def.discountPercent())
                        .category(def.category())
                        .categoryName(def.category() != null ? def.category().getName() : "General")
                        .rating(def.rating())
                        .reviewCount(def.reviewCount())
                        .releaseDate(new Date())
                        .productAvailable(def.stock() > 0)
                        .stockQuantity(def.stock())
                        .imageUrl(def.imageUrl())
                        .isFeatured(def.featured())
                        .isDeal(def.deal())
                        .build();
                p.setSlug(def.slug());
                p.setLowStockAlert(def.lowStockAlert());
                productRepository.save(p);
                inserted++;
            }
        }
        if (inserted > 0) {
            log.info("Seeded {} new products (total: {})", inserted, productRepository.count());
        }
    }

    private void seedSampleAddresses() {
        User customer = userRepository.findByEmail("john@example.com").orElse(null);
        if (customer == null) return;
        List<Address> existing = addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(customer.getId());
        if (!existing.isEmpty()) return;

        Address home = Address.builder()
                .user(customer)
                .addressType("Home")
                .recipientName("John Doe")
                .phone("+91 9876543210")
                .streetAddress("123, MG Road, Indiranagar")
                .city("Bangalore")
                .state("Karnataka")
                .postalCode("560001")
                .country("India")
                .isDefault(true)
                .build();

        Address office = Address.builder()
                .user(customer)
                .addressType("Office")
                .recipientName("John Doe")
                .phone("+91 9876543210")
                .streetAddress("456, IT Park, Whitefield")
                .city("Bangalore")
                .state("Karnataka")
                .postalCode("560066")
                .country("India")
                .isDefault(false)
                .build();

        addressRepository.saveAll(Arrays.asList(home, office));
        log.info("Seeded 2 sample addresses for demo customer");
    }

    private void seedSampleOrders() {
        User customer = userRepository.findByEmail("john@example.com").orElse(null);
        if (customer == null) return;

        Product iphone = productRepository.findBySlugIgnoreCase("apple-iphone-15-128gb").orElse(null);
        Product sony = productRepository.findBySlugIgnoreCase("sony-wh-1000xm5").orElse(null);
        Product nike = productRepository.findBySlugIgnoreCase("nike-air-max-270").orElse(null);
        Product dell = productRepository.findBySlugIgnoreCase("dell-inspiron-15").orElse(null);

        if (!orderRepository.existsByOrderNumber("#SHO123456") && iphone != null && sony != null && nike != null) {
            Order o1 = Order.builder()
                    .orderNumber("#SHO123456")
                    .user(customer)
                    .shippingAddress("John Doe (Home), 123, MG Road, Bangalore, Karnataka - 560001. Phone: +91 9876543210")
                    .deliveryMethod("Standard Delivery")
                    .paymentMethod("Test / Mock Payment")
                    .paymentStatus("MOCK_DEMO")
                    .orderStatus(OrderStatus.OUT_FOR_DELIVERY)
                    .subtotal(new BigDecimal("108997.00"))
                    .discount(new BigDecimal("5000.00"))
                    .deliveryFee(BigDecimal.ZERO)
                    .totalAmount(new BigDecimal("103997.00"))
                    .orderDate(LocalDateTime.now().minusDays(2))
                    .estimatedDeliveryDate(LocalDateTime.now().plusDays(2))
                    .items(new ArrayList<>())
                    .build();
            o1.getItems().add(OrderItem.builder().order(o1).product(iphone).productName(iphone.getName())
                    .productImageUrl(iphone.getImageUrl()).selectedVariant("Pink 128GB").price(iphone.getPrice())
                    .quantity(1).subtotal(iphone.getPrice()).build());
            o1.getItems().add(OrderItem.builder().order(o1).product(sony).productName(sony.getName())
                    .productImageUrl(sony.getImageUrl()).selectedVariant("Black").price(sony.getPrice())
                    .quantity(1).subtotal(sony.getPrice()).build());
            o1.getItems().add(OrderItem.builder().order(o1).product(nike).productName(nike.getName())
                    .productImageUrl(nike.getImageUrl()).selectedVariant("White / Black").price(nike.getPrice())
                    .quantity(1).subtotal(nike.getPrice()).build());
            orderRepository.save(o1);
        }

        if (!orderRepository.existsByOrderNumber("#SHO123455") && dell != null) {
            Order o2 = Order.builder()
                    .orderNumber("#SHO123455")
                    .user(customer)
                    .shippingAddress("John Doe (Home), 123, MG Road, Bangalore, Karnataka - 560001. Phone: +91 9876543210")
                    .deliveryMethod("Standard Delivery")
                    .paymentMethod("UPI (Mock)")
                    .paymentStatus("MOCK_DEMO")
                    .orderStatus(OrderStatus.DELIVERED)
                    .subtotal(new BigDecimal("56999.00"))
                    .discount(new BigDecimal("2000.00"))
                    .deliveryFee(BigDecimal.ZERO)
                    .totalAmount(new BigDecimal("54999.00"))
                    .orderDate(LocalDateTime.now().minusDays(8))
                    .estimatedDeliveryDate(LocalDateTime.now().minusDays(4))
                    .items(new ArrayList<>())
                    .build();
            o2.getItems().add(OrderItem.builder().order(o2).product(dell).productName(dell.getName())
                    .productImageUrl(dell.getImageUrl()).selectedVariant("Platinum Silver").price(dell.getPrice())
                    .quantity(1).subtotal(dell.getPrice()).build());
            orderRepository.save(o2);
        }

        if (!orderRepository.existsByOrderNumber("#SHO123454") && sony != null) {
            Order o3 = Order.builder()
                    .orderNumber("#SHO123454")
                    .user(customer)
                    .shippingAddress("John Doe (Office), 456, IT Park, Whitefield, Bangalore, Karnataka - 560066. Phone: +91 9876543210")
                    .deliveryMethod("Standard Delivery")
                    .paymentMethod("Card (Mock)")
                    .paymentStatus("MOCK_DEMO")
                    .orderStatus(OrderStatus.CANCELLED)
                    .subtotal(new BigDecimal("29999.00"))
                    .discount(BigDecimal.ZERO)
                    .deliveryFee(BigDecimal.ZERO)
                    .totalAmount(new BigDecimal("29999.00"))
                    .orderDate(LocalDateTime.now().minusDays(15))
                    .estimatedDeliveryDate(null)
                    .items(new ArrayList<>())
                    .build();
            o3.getItems().add(OrderItem.builder().order(o3).product(sony).productName(sony.getName())
                    .productImageUrl(sony.getImageUrl()).selectedVariant("Black").price(sony.getPrice())
                    .quantity(1).subtotal(sony.getPrice()).build());
            orderRepository.save(o3);
        }
    }

    private record SeedCategory(String name, String slug, String icon, String description, String imageUrl) {}

    private record SeedProduct(String name, String slug, String brand, String description,
                               String price, String originalPrice, int discountPercent,
                               Category category, double rating, int reviewCount,
                               int stock, int lowStockAlert, boolean featured, boolean deal, String imageUrl) {}
}
