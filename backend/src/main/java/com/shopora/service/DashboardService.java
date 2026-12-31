package com.shopora.service;

import com.shopora.dto.DashboardStatsResponse;
import com.shopora.dto.OrderResponse;
import com.shopora.dto.ProductResponse;
import com.shopora.dto.UserResponse;
import com.shopora.entity.Order;
import com.shopora.entity.OrderStatus;
import com.shopora.entity.Product;
import com.shopora.entity.Role;
import com.shopora.entity.User;
import com.shopora.exception.BadRequestException;
import com.shopora.exception.ResourceNotFoundException;
import com.shopora.repository.CategoryRepository;
import com.shopora.repository.OrderRepository;
import com.shopora.repository.ProductRepository;
import com.shopora.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
public class DashboardService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductService productService;

    @Autowired
    private OrderService orderService;

    @Autowired
    private AuthService authService;

    @Transactional(readOnly = true)
    public DashboardStatsResponse getAdminStats() {
        return getAdminStats(null, null);
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getAdminStats(LocalDate startDate, LocalDate endDate) {
        long totalOrders;
        BigDecimal totalRevenue;
        long processingOrders;
        long deliveredOrders;
        long cancelledOrders;
        List<Order> recentOrderEntities;

        if (startDate != null || endDate != null) {
            LocalDateTime start = (startDate != null ? startDate : LocalDate.of(2020, 1, 1)).atStartOfDay();
            LocalDateTime end = (endDate != null ? endDate : LocalDate.now()).atTime(LocalTime.MAX);
            List<Order> rangeOrders = orderRepository.findByOrderDateBetweenOrderByOrderDateDesc(start, end);
            totalOrders = rangeOrders.size();
            totalRevenue = rangeOrders.stream()
                    .filter(o -> o.getOrderStatus() != OrderStatus.CANCELLED)
                    .map(Order::getTotalAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            processingOrders = rangeOrders.stream()
                    .filter(o -> o.getOrderStatus() != OrderStatus.DELIVERED && o.getOrderStatus() != OrderStatus.CANCELLED)
                    .count();
            deliveredOrders = rangeOrders.stream()
                    .filter(o -> o.getOrderStatus() == OrderStatus.DELIVERED)
                    .count();
            cancelledOrders = rangeOrders.stream()
                    .filter(o -> o.getOrderStatus() == OrderStatus.CANCELLED)
                    .count();
            recentOrderEntities = rangeOrders.stream().limit(10).toList();
        } else {
            totalOrders = orderRepository.countTotalOrders();
            totalRevenue = orderRepository.calculateTotalRevenue();
            deliveredOrders = orderRepository.countByOrderStatus(OrderStatus.DELIVERED);
            cancelledOrders = orderRepository.countByOrderStatus(OrderStatus.CANCELLED);
            processingOrders = Math.max(0, totalOrders - deliveredOrders - cancelledOrders);
            recentOrderEntities = orderRepository.findAllByOrderByOrderDateDesc(
                    PageRequest.of(0, 10, Sort.by("orderDate").descending())
            ).getContent();
        }

        long totalProducts = productRepository.count();
        long totalCategories = categoryRepository.count();
        long totalUsers = userRepository.count();

        List<Product> lowStockEntities = productRepository.findLowStockProducts();
        long lowStockCount = lowStockEntities.size();

        List<ProductResponse> lowStockProducts = lowStockEntities.stream()
                .limit(10)
                .map(productService::mapToResponse)
                .toList();

        List<OrderResponse> recentOrders = recentOrderEntities.stream()
                .map(orderService::mapToResponse)
                .toList();

        return DashboardStatsResponse.builder()
                .totalOrders(totalOrders)
                .totalRevenue(totalRevenue != null ? totalRevenue : BigDecimal.ZERO)
                .totalProducts(totalProducts)
                .totalCategories(totalCategories)
                .totalUsers(totalUsers)
                .processingOrders(processingOrders)
                .deliveredOrders(deliveredOrders)
                .cancelledOrders(cancelledOrders)
                .lowStockCount(lowStockCount)
                .lowStockProducts(lowStockProducts)
                .recentOrders(recentOrders)
                .build();
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll(Sort.by("createdAt").descending()).stream()
                .map(authService::mapToUserResponse)
                .toList();
    }

    @Transactional
    public UserResponse updateUserStatus(Long targetUserId, boolean active, Long actingAdminId) {
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + targetUserId));

        if (!active && user.getRole() == Role.ROLE_ADMIN) {
            throw new BadRequestException("Administrator accounts cannot be deactivated");
        }
        if (!active && user.getId().equals(actingAdminId)) {
            throw new BadRequestException("You cannot deactivate your own account");
        }

        user.setActive(active);
        User saved = userRepository.save(user);
        return authService.mapToUserResponse(saved);
    }
}
