package com.shopora;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopora.config.DataInitializer;
import com.shopora.dto.*;
import com.shopora.entity.*;
import com.shopora.exception.BadRequestException;
import com.shopora.exception.ResourceNotFoundException;
import com.shopora.repository.*;
import com.shopora.service.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestPropertySource(locations = "classpath:application-test.properties")
@Transactional
public class ShoporaIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private AuthService authService;
    @Autowired private CartService cartService;
    @Autowired private OrderService orderService;
    @Autowired private ProductService productService;
    @Autowired private CategoryService categoryService;
    @Autowired private AddressService addressService;
    @Autowired private DashboardService dashboardService;
    @Autowired private DataInitializer dataInitializer;
    @Autowired private UserRepository userRepository;
    @Autowired private ProductRepository productRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private OrderRepository orderRepository;

    @Test
    void testDuplicateRegistrationCaseInsensitiveRejected() {
        authService.register(RegisterRequest.builder()
                .fullName("Dup User")
                .email("dupuser@test.com")
                .password("Password123!")
                .build());

        assertThrows(BadRequestException.class, () ->
                authService.register(RegisterRequest.builder()
                        .fullName("Dup User 2")
                        .email("  DUPUSER@test.com  ")
                        .password("Password123!")
                        .build()));
    }

    @Test
    void testProfileUpdateAndPasswordChange() {
        AuthResponse reg = authService.register(RegisterRequest.builder()
                .fullName("Initial Name")
                .email("profile_user@test.com")
                .password("OldPass123!")
                .build());

        UserResponse updated = authService.updateProfile(reg.getId(), new ProfileUpdateRequest("Updated Name", "+91 9000011111"));
        assertEquals("Updated Name", updated.getFullName());
        assertEquals("+91 9000011111", updated.getPhone());

        assertThrows(BadRequestException.class, () ->
                authService.changePassword(reg.getId(), new PasswordChangeRequest("WrongPass!", "NewPass123!")));

        authService.changePassword(reg.getId(), new PasswordChangeRequest("OldPass123!", "NewPass123!"));

        AuthResponse loginRes = authService.login(AuthRequest.builder()
                .email("profile_user@test.com")
                .password("NewPass123!")
                .build());
        assertNotNull(loginRes.getToken());
    }

    @Test
    void testVariantCartRowsAndStandardDeliveryFeeUnder499() {
        AuthResponse reg = authService.register(RegisterRequest.builder()
                .fullName("Variant Shopper")
                .email("variant@test.com")
                .password("Password123!")
                .build());

        Product item = productRepository.save(Product.builder()
                .name("Variant Phone Case")
                .brand("Shopora")
                .price(new BigDecimal("200.00"))
                .originalPrice(new BigDecimal("250.00"))
                .stockQuantity(3)
                .productAvailable(true)
                .releaseDate(new Date())
                .categoryName("Accessories")
                .build());

        cartService.addToCart(reg.getId(), CartItemRequest.builder()
                .productId(item.getId()).quantity(1).selectedColor("Black").selectedStorage("128GB").build());
        CartResponse cart = cartService.addToCart(reg.getId(), CartItemRequest.builder()
                .productId(item.getId()).quantity(1).selectedColor("Blue").selectedStorage("256GB").build());

        // Separate variant rows preserved
        assertEquals(2, cart.getItems().size());
        assertEquals(2, cart.getTotalItems());
        assertEquals(new BigDecimal("400.00"), cart.getSubtotal());
        assertEquals(new BigDecimal("49"), cart.getDeliveryFee());
        assertEquals(new BigDecimal("449.00"), cart.getTotalAmount());

        // Aggregated stock across variants enforced (3 total, 2 already in cart -> adding 2 caps at 1 more = 3 total)
        CartResponse afterThird = cartService.addToCart(reg.getId(), CartItemRequest.builder()
                .productId(item.getId()).quantity(5).selectedColor("Black").selectedStorage("128GB").build());
        assertEquals(3, afterThird.getTotalItems());

        assertThrows(BadRequestException.class, () ->
                cartService.addToCart(reg.getId(), CartItemRequest.builder()
                        .productId(item.getId()).quantity(1).selectedColor("Red").build()));
    }

    @Test
    void testCheckoutAuthoritativeCouponAndHonestPaymentStatus() {
        AuthResponse reg = authService.register(RegisterRequest.builder()
                .fullName("Coupon Buyer")
                .email("coupon@test.com")
                .password("Password123!")
                .build());

        Product item = productRepository.save(Product.builder()
                .name("Test Laptop")
                .brand("Dell")
                .price(new BigDecimal("10000.00"))
                .originalPrice(new BigDecimal("12000.00"))
                .stockQuantity(5)
                .productAvailable(true)
                .releaseDate(new Date())
                .categoryName("Electronics")
                .build());

        cartService.addToCart(reg.getId(), CartItemRequest.builder()
                .productId(item.getId()).quantity(1).build());

        OrderResponse order = orderService.checkout(reg.getId(), CheckoutRequest.builder()
                .shippingAddress("42 MG Road, Bangalore")
                .deliveryMethod("Express Delivery")
                .paymentMethod("MOCK_CARD")
                .couponCode("SHOPORA10")
                .build());

        assertEquals("MOCK_DEMO", order.getPaymentStatus()); // NEVER "PAID" without gateway
        assertEquals(new BigDecimal("10000.00"), order.getSubtotal());
        assertEquals(new BigDecimal("1000"), order.getDiscount());
        assertEquals(new BigDecimal("99"), order.getDeliveryFee());
        assertEquals(new BigDecimal("9099.00"), order.getTotalAmount());

        // Admin cancellation restores stock and blocks invalid transition afterwards
        OrderResponse cancelled = orderService.updateOrderStatusAdmin(order.getId(), OrderStatus.CANCELLED);
        assertEquals(OrderStatus.CANCELLED, cancelled.getOrderStatus());
        assertEquals(5, productRepository.findById(item.getId()).orElseThrow().getStockQuantity());
        assertThrows(BadRequestException.class, () ->
                orderService.updateOrderStatusAdmin(order.getId(), OrderStatus.SHIPPED));
    }

    @Test
    void testCrossUserIsolationAndHistoricalSnapshotPreservedOnProductDelete() {
        AuthResponse userA = authService.register(RegisterRequest.builder()
                .fullName("User A").email("user_a_iso@test.com").password("Password123!").build());
        AuthResponse userB = authService.register(RegisterRequest.builder()
                .fullName("User B").email("user_b_iso@test.com").password("Password123!").build());

        AddressResponse addrA = addressService.createAddress(userA.getId(), AddressRequest.builder()
                .addressType("Home").recipientName("User A").phone("9876543210")
                .streetAddress("Street A").city("City").state("State").postalCode("560001").country("India").build());

        Product prod = productRepository.save(Product.builder()
                .name("Snapshot Phone").brand("Apple").price(new BigDecimal("5000.00"))
                .stockQuantity(5).productAvailable(true).releaseDate(new Date()).categoryName("Electronics").build());

        CartResponse cartA = cartService.addToCart(userA.getId(), CartItemRequest.builder()
                .productId(prod.getId()).quantity(1).build());
        Long cartItemIdA = cartA.getItems().get(0).getId();

        // User B cannot modify User A's cart or address
        assertThrows(BadRequestException.class, () -> cartService.updateQuantity(userB.getId(), cartItemIdA, 2));
        assertThrows(ResourceNotFoundException.class, () -> addressService.deleteAddress(userB.getId(), addrA.getId()));

        // User B cannot checkout using User A's addressId
        cartService.addToCart(userB.getId(), CartItemRequest.builder().productId(prod.getId()).quantity(1).build());
        assertThrows(ResourceNotFoundException.class, () -> orderService.checkout(userB.getId(),
                CheckoutRequest.builder().addressId(addrA.getId()).paymentMethod("COD").build()));

        // User A places order, User B cannot view it
        OrderResponse orderA = orderService.checkout(userA.getId(), CheckoutRequest.builder()
                .addressId(addrA.getId()).paymentMethod("COD").build());
        assertEquals("PENDING", orderA.getPaymentStatus());
        assertThrows(ResourceNotFoundException.class, () -> orderService.getOrderById(userB.getId(), orderA.getId()));

        // Deleting product succeeds and preserves order item snapshot
        productService.deleteProduct(prod.getId());
        OrderResponse reloaded = orderService.getOrderById(userA.getId(), orderA.getId());
        assertEquals(1, reloaded.getItems().size());
        assertEquals("Snapshot Phone", reloaded.getItems().get(0).getProductName());
        assertNull(reloaded.getItems().get(0).getProductId());
    }

    @Test
    void testCategoryDeletionRequiresReassignmentWhenProductsExist() {
        CategoryResponse src = categoryService.createCategory(CategoryRequest.builder()
                .name("TempSourceCat").description("Source").build());
        CategoryResponse dst = categoryService.createCategory(CategoryRequest.builder()
                .name("TempTargetCat").description("Target").build());

        ProductResponse p = productService.mapToResponse(productRepository.save(Product.builder()
                .name("Linked Product").brand("Brand").price(new BigDecimal("100.00"))
                .category(categoryRepository.findById(src.getId()).orElseThrow())
                .categoryName(src.getName()).stockQuantity(4).productAvailable(true).releaseDate(new Date()).build()));

        assertThrows(BadRequestException.class, () -> categoryService.deleteCategory(src.getId()));
        categoryService.deleteCategory(src.getId(), dst.getId());
        assertEquals("TempTargetCat", productRepository.findById(p.getId()).orElseThrow().getCategoryName());
    }

    @Test
    void testSecurityEndpointsAndSafeSortAllowlist() throws Exception {
        // Health is public
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));

        // Invalid sortBy falls back safely instead of 500
        mockMvc.perform(get("/api/products").param("sortBy", "maliciousField"))
                .andExpect(status().isOk());

        // Unauthenticated protected endpoints -> 401
        mockMvc.perform(get("/api/admin/dashboard")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());

        // Invalid JWT -> 401
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer invalid.jwt.token"))
                .andExpect(status().isUnauthorized());

        // Customer cannot access admin routes -> 403
        AuthResponse customer = authService.register(RegisterRequest.builder()
                .fullName("Regular Customer").email("sec_cust@test.com").password("Password123!").build());
        mockMvc.perform(get("/api/admin/dashboard").header("Authorization", "Bearer " + customer.getToken()))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/admin/users").header("Authorization", "Bearer " + customer.getToken()))
                .andExpect(status().isForbidden());

        // Admin can access dashboard & invalid product payload returns 400
        AuthResponse admin = authService.login(AuthRequest.builder()
                .email("admin@test.com").password("AdminTest123!").build());
        mockMvc.perform(get("/api/admin/dashboard").header("Authorization", "Bearer " + admin.getToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        ProductRequest badProduct = ProductRequest.builder().name("").price(new BigDecimal("-5")).stockQuantity(-1).build();
        mockMvc.perform(post("/api/products/json")
                        .header("Authorization", "Bearer " + admin.getToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(badProduct)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void testDataInitializerIsIdempotent() {
        long catsBefore = categoryRepository.count();
        long prodsBefore = productRepository.count();
        long usersBefore = userRepository.count();
        long ordersBefore = orderRepository.count();

        dataInitializer.run();

        assertEquals(catsBefore, categoryRepository.count());
        assertEquals(prodsBefore, productRepository.count());
        assertEquals(usersBefore, userRepository.count());
        assertEquals(ordersBefore, orderRepository.count());
        assertNotNull(dashboardService.getAdminStats());
    }
}
