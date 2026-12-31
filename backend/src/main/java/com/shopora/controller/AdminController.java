package com.shopora.controller;

import com.shopora.dto.ApiResponse;
import com.shopora.dto.DashboardStatsResponse;
import com.shopora.dto.OrderResponse;
import com.shopora.dto.OrderStatusUpdateRequest;
import com.shopora.dto.PagedResponse;
import com.shopora.dto.ProductResponse;
import com.shopora.dto.UserResponse;
import com.shopora.dto.UserStatusUpdateRequest;
import com.shopora.security.UserPrincipal;
import com.shopora.service.DashboardService;
import com.shopora.service.OrderService;
import com.shopora.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
@Tag(name = "Admin", description = "Endpoints for administrator dashboard, analytics, users, inventory, and order management")
public class AdminController {

    @Autowired
    private DashboardService dashboardService;

    @Autowired
    private OrderService orderService;

    @Autowired
    private ProductService productService;

    @GetMapping("/dashboard")
    @Operation(summary = "Get admin dashboard KPI metrics, low stock alerts, and sales summaries")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getDashboardStats(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        DashboardStatsResponse stats = dashboardService.getAdminStats(startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/orders")
    @Operation(summary = "Get all customer orders (paginated) for admin management")
    public ResponseEntity<PagedResponse<OrderResponse>> getAllOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        PagedResponse<OrderResponse> orders = orderService.getAllOrdersAdmin(page, size);
        return ResponseEntity.ok(orders);
    }

    @PutMapping("/orders/{id}/status")
    @Operation(summary = "Update order status with lifecycle validation and stock restore on cancel")
    public ResponseEntity<ApiResponse<OrderResponse>> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody OrderStatusUpdateRequest request
    ) {
        OrderResponse updated = orderService.updateOrderStatusAdmin(id, request.getStatus());
        return ResponseEntity.ok(ApiResponse.success("Order status updated successfully", updated));
    }

    @GetMapping("/low-stock")
    @Operation(summary = "Get products at or below their low stock threshold")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getLowStockProducts() {
        return ResponseEntity.ok(ApiResponse.success(productService.getLowStockProducts()));
    }

    @GetMapping("/users")
    @Operation(summary = "Get registered user accounts without exposing credentials")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getAllUsers() {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getAllUsers()));
    }

    @PutMapping("/users/{id}/status")
    @Operation(summary = "Activate or deactivate a customer account")
    public ResponseEntity<ApiResponse<UserResponse>> updateUserStatus(
            @PathVariable Long id,
            @Valid @RequestBody UserStatusUpdateRequest request,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        UserResponse updated = dashboardService.updateUserStatus(id, request.getActive(), principal.getId());
        return ResponseEntity.ok(ApiResponse.success("User status updated successfully", updated));
    }
}
