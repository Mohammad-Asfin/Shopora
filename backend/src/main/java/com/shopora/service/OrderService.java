package com.shopora.service;

import com.shopora.dto.*;
import com.shopora.entity.*;
import com.shopora.exception.BadRequestException;
import com.shopora.exception.ResourceNotFoundException;
import com.shopora.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AddressRepository addressRepository;

    private static final SecureRandom RANDOM = new SecureRandom();

    @Transactional
    public OrderResponse checkout(Long userId, CheckoutRequest request) {
        if (request.getPaymentMethod() == null || request.getPaymentMethod().trim().isEmpty()) {
            throw new BadRequestException("Payment method is required");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<CartItem> cartItems = cartItemRepository.findByUserIdOrderByCreatedAtDesc(userId);
        if (cartItems.isEmpty()) {
            throw new BadRequestException("Cannot checkout with an empty cart");
        }

        // Determine Shipping Address string (never silently ignore invalid/foreign addressId)
        String shippingAddressStr = request.getShippingAddress();
        if (request.getAddressId() != null) {
            Address address = addressRepository.findByIdAndUserId(request.getAddressId(), userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Shipping address not found with id: " + request.getAddressId()));
            shippingAddressStr = String.format("%s (%s), %s, %s, %s - %s. Phone: %s",
                    address.getRecipientName(),
                    address.getAddressType(),
                    address.getStreetAddress(),
                    address.getCity(),
                    address.getState(),
                    address.getPostalCode(),
                    address.getPhone());
        }

        if (shippingAddressStr == null || shippingAddressStr.trim().isEmpty()) {
            throw new BadRequestException("Shipping address is required");
        }

        // Aggregate requested quantities per productId sorted ascending to lock deterministically
        Map<Long, Integer> qtyByProduct = new TreeMap<>();
        for (CartItem item : cartItems) {
            if (item.getQuantity() <= 0) {
                throw new BadRequestException("Invalid cart quantity for product: " + item.getProduct().getName());
            }
            Long pid = item.getProduct().getId();
            qtyByProduct.merge(pid, item.getQuantity(), Integer::sum);
        }

        // Acquire pessimistic write locks on all involved products in consistent ID order
        Map<Long, Product> lockedProducts = new HashMap<>();
        for (Map.Entry<Long, Integer> entry : qtyByProduct.entrySet()) {
            Long productId = entry.getKey();
            int requiredQty = entry.getValue();
            Product product = productRepository.findByIdForUpdate(productId)
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));
            if (!product.isProductAvailable() || product.getStockQuantity() <= 0) {
                throw new BadRequestException("Product '" + product.getName() + "' is currently unavailable or out of stock");
            }
            if (product.getStockQuantity() < requiredQty) {
                throw new BadRequestException("Insufficient stock for product '" + product.getName() +
                        "'. Available: " + product.getStockQuantity() + ", Requested: " + requiredQty);
            }
            lockedProducts.put(productId, product);
        }

        // Authoritative backend pricing calculation
        BigDecimal subtotal = BigDecimal.ZERO;
        for (CartItem item : cartItems) {
            Product product = lockedProducts.get(item.getProduct().getId());
            subtotal = subtotal.add(product.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
        }

        BigDecimal couponDiscount = PricingRules.calculateCouponDiscount(request.getCouponCode(), subtotal);
        String deliveryMethod = (request.getDeliveryMethod() != null && !request.getDeliveryMethod().isBlank())
                ? request.getDeliveryMethod().trim()
                : "Standard Delivery";
        BigDecimal deliveryFee = PricingRules.calculateDeliveryFee(subtotal, deliveryMethod);
        BigDecimal totalAmount = PricingRules.calculateTotal(subtotal, couponDiscount, deliveryFee);

        // Never mark unverified mock/UPI/card orders as PAID without a real payment gateway
        String paymentMethod = request.getPaymentMethod().trim();
        String lowerPay = paymentMethod.toLowerCase();
        String paymentStatus = (lowerPay.contains("cod") || lowerPay.contains("cash"))
                ? "PENDING"
                : "MOCK_DEMO";

        // Generate collision-checked Order ID e.g. #SHO102938
        String orderNumber = generateUniqueOrderNumber();

        Order order = Order.builder()
                .orderNumber(orderNumber)
                .user(user)
                .shippingAddress(shippingAddressStr.trim())
                .deliveryMethod(deliveryMethod)
                .paymentMethod(paymentMethod)
                .paymentStatus(paymentStatus)
                .orderStatus(OrderStatus.CONFIRMED)
                .subtotal(subtotal)
                .discount(couponDiscount)
                .deliveryFee(deliveryFee)
                .totalAmount(totalAmount)
                .orderDate(LocalDateTime.now())
                .estimatedDeliveryDate(LocalDateTime.now().plusDays(deliveryMethod.toLowerCase().contains("express") ? 2 : 4))
                .items(new ArrayList<>())
                .build();

        // Deduct locked inventory once per product and create immutable OrderItem snapshots
        for (Map.Entry<Long, Integer> entry : qtyByProduct.entrySet()) {
            Product product = lockedProducts.get(entry.getKey());
            int remainingStock = product.getStockQuantity() - entry.getValue();
            product.setStockQuantity(remainingStock);
            product.setProductAvailable(remainingStock > 0);
            productRepository.save(product);
        }

        for (CartItem item : cartItems) {
            Product product = lockedProducts.get(item.getProduct().getId());
            String imgUrl = product.getImageUrl();
            if (product.getImageData() != null && product.getImageData().length > 0) {
                imgUrl = "/api/product/" + product.getId() + "/image";
            }

            String variant = "";
            if (item.getSelectedColor() != null && !item.getSelectedColor().isBlank()) {
                variant += item.getSelectedColor().trim() + " ";
            }
            if (item.getSelectedStorage() != null && !item.getSelectedStorage().isBlank()) {
                variant += item.getSelectedStorage().trim();
            }

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .productName(product.getName())
                    .productImageUrl(imgUrl)
                    .selectedVariant(variant.trim().isEmpty() ? null : variant.trim())
                    .price(product.getPrice())
                    .quantity(item.getQuantity())
                    .subtotal(product.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                    .build();

            order.getItems().add(orderItem);
        }

        Order savedOrder = orderRepository.save(order);

        // Clear cart only after order persistence succeeds
        cartItemRepository.deleteByUserId(userId);

        return mapToResponse(savedOrder);
    }

    private String generateUniqueOrderNumber() {
        for (int attempt = 0; attempt < 20; attempt++) {
            String candidate = "#SHO" + (100000 + RANDOM.nextInt(900000));
            if (!orderRepository.existsByOrderNumber(candidate)) {
                return candidate;
            }
        }
        return "#SHO" + (System.currentTimeMillis() % 100000000L);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getUserOrders(Long userId) {
        return orderRepository.findByUserIdOrderByOrderDateDesc(userId).stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getUserOrdersByStatus(Long userId, OrderStatus status) {
        return orderRepository.findByUserIdAndOrderStatusOrderByOrderDateDesc(userId, status).stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long userId, Long orderId) {
        Order order = orderRepository.findByIdAndUserId(orderId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));
        return mapToResponse(order);
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderByOrderNumber(Long userId, String orderNumber) {
        Order order = orderRepository.findByOrderNumberAndUserId(orderNumber, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with order number: " + orderNumber));
        return mapToResponse(order);
    }

    @Transactional(readOnly = true)
    public PagedResponse<OrderResponse> getAllOrdersAdmin(int page, int size) {
        if (size > 100) size = 100;
        if (size < 1) size = 10;
        if (page < 0) page = 0;

        Pageable pageable = PageRequest.of(page, size, Sort.by("orderDate").descending());
        Page<Order> orderPage = orderRepository.findAllByOrderByOrderDateDesc(pageable);

        List<OrderResponse> content = orderPage.getContent().stream()
                .map(this::mapToResponse)
                .toList();

        return PagedResponse.<OrderResponse>builder()
                .content(content)
                .page(orderPage.getNumber())
                .size(orderPage.getSize())
                .totalElements(orderPage.getTotalElements())
                .totalPages(orderPage.getTotalPages())
                .last(orderPage.isLast())
                .build();
    }

    @Transactional
    public OrderResponse updateOrderStatusAdmin(Long orderId, OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        OrderStatus current = order.getOrderStatus();
        if (current == newStatus) {
            return mapToResponse(order);
        }
        if (current == OrderStatus.CANCELLED) {
            throw new BadRequestException("Cannot change status of a cancelled order");
        }
        if (current == OrderStatus.DELIVERED) {
            throw new BadRequestException("Cannot change status of a delivered order");
        }
        if (newStatus != OrderStatus.CANCELLED && newStatus.ordinal() < current.ordinal()) {
            throw new BadRequestException("Invalid status transition from " + current + " to " + newStatus);
        }

        order.setOrderStatus(newStatus);
        if (newStatus == OrderStatus.CANCELLED) {
            restoreOrderStock(order);
        }
        Order updated = orderRepository.save(order);
        return mapToResponse(updated);
    }

    @Transactional
    public OrderResponse cancelOrder(Long userId, Long orderId) {
        Order order = orderRepository.findByIdAndUserId(orderId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        if (order.getOrderStatus() == OrderStatus.DELIVERED || order.getOrderStatus() == OrderStatus.CANCELLED) {
            throw new BadRequestException("Order cannot be cancelled in status: " + order.getOrderStatus());
        }

        order.setOrderStatus(OrderStatus.CANCELLED);
        restoreOrderStock(order);

        Order saved = orderRepository.save(order);
        return mapToResponse(saved);
    }

    private void restoreOrderStock(Order order) {
        for (OrderItem item : order.getItems()) {
            if (item.getProduct() != null) {
                Product product = productRepository.findByIdForUpdate(item.getProduct().getId())
                        .orElse(item.getProduct());
                product.setStockQuantity(product.getStockQuantity() + item.getQuantity());
                product.setProductAvailable(true);
                productRepository.save(product);
            }
        }
    }

    public OrderResponse mapToResponse(Order order) {
        List<OrderItemResponse> itemResponses = order.getItems().stream()
                .map(item -> OrderItemResponse.builder()
                        .id(item.getId())
                        .productId(item.getProduct() != null ? item.getProduct().getId() : null)
                        .productName(item.getProductName())
                        .productImageUrl(item.getProductImageUrl())
                        .selectedVariant(item.getSelectedVariant())
                        .price(item.getPrice())
                        .quantity(item.getQuantity())
                        .subtotal(item.getSubtotal())
                        .build())
                .toList();

        return OrderResponse.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .userId(order.getUser().getId())
                .userEmail(order.getUser().getEmail())
                .userName(order.getUser().getFullName())
                .shippingAddress(order.getShippingAddress())
                .deliveryMethod(order.getDeliveryMethod())
                .paymentMethod(order.getPaymentMethod())
                .paymentStatus(order.getPaymentStatus())
                .orderStatus(order.getOrderStatus())
                .subtotal(order.getSubtotal())
                .discount(order.getDiscount())
                .deliveryFee(order.getDeliveryFee())
                .totalAmount(order.getTotalAmount())
                .orderDate(order.getOrderDate())
                .estimatedDeliveryDate(order.getEstimatedDeliveryDate())
                .items(itemResponses)
                .build();
    }
}
