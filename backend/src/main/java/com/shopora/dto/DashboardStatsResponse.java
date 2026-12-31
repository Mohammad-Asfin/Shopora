package com.shopora.dto;

import java.math.BigDecimal;
import java.util.List;

public class DashboardStatsResponse {
    private long totalOrders;
    private BigDecimal totalRevenue;
    private long totalProducts;
    private long totalCategories;
    private long totalUsers;
    private long processingOrders;
    private long deliveredOrders;
    private long cancelledOrders;
    private long lowStockCount;
    private List<ProductResponse> lowStockProducts;
    private List<OrderResponse> recentOrders;

    public DashboardStatsResponse() {}

    public DashboardStatsResponse(long totalOrders, BigDecimal totalRevenue, long totalProducts,
                                  long lowStockCount, List<ProductResponse> lowStockProducts, List<OrderResponse> recentOrders) {
        this(totalOrders, totalRevenue, totalProducts, 0, 0, 0, 0, 0, lowStockCount, lowStockProducts, recentOrders);
    }

    public DashboardStatsResponse(long totalOrders, BigDecimal totalRevenue, long totalProducts,
                                  long totalCategories, long totalUsers, long processingOrders,
                                  long deliveredOrders, long cancelledOrders,
                                  long lowStockCount, List<ProductResponse> lowStockProducts, List<OrderResponse> recentOrders) {
        this.totalOrders = totalOrders;
        this.totalRevenue = totalRevenue;
        this.totalProducts = totalProducts;
        this.totalCategories = totalCategories;
        this.totalUsers = totalUsers;
        this.processingOrders = processingOrders;
        this.deliveredOrders = deliveredOrders;
        this.cancelledOrders = cancelledOrders;
        this.lowStockCount = lowStockCount;
        this.lowStockProducts = lowStockProducts;
        this.recentOrders = recentOrders;
    }

    public long getTotalOrders() { return totalOrders; }
    public void setTotalOrders(long totalOrders) { this.totalOrders = totalOrders; }

    public BigDecimal getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }

    public long getTotalProducts() { return totalProducts; }
    public void setTotalProducts(long totalProducts) { this.totalProducts = totalProducts; }

    public long getTotalCategories() { return totalCategories; }
    public void setTotalCategories(long totalCategories) { this.totalCategories = totalCategories; }

    public long getTotalUsers() { return totalUsers; }
    public void setTotalUsers(long totalUsers) { this.totalUsers = totalUsers; }

    public long getProcessingOrders() { return processingOrders; }
    public void setProcessingOrders(long processingOrders) { this.processingOrders = processingOrders; }

    public long getDeliveredOrders() { return deliveredOrders; }
    public void setDeliveredOrders(long deliveredOrders) { this.deliveredOrders = deliveredOrders; }

    public long getCancelledOrders() { return cancelledOrders; }
    public void setCancelledOrders(long cancelledOrders) { this.cancelledOrders = cancelledOrders; }

    public long getLowStockCount() { return lowStockCount; }
    public void setLowStockCount(long lowStockCount) { this.lowStockCount = lowStockCount; }

    public List<ProductResponse> getLowStockProducts() { return lowStockProducts; }
    public void setLowStockProducts(List<ProductResponse> lowStockProducts) { this.lowStockProducts = lowStockProducts; }

    public List<OrderResponse> getRecentOrders() { return recentOrders; }
    public void setRecentOrders(List<OrderResponse> recentOrders) { this.recentOrders = recentOrders; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private long totalOrders;
        private BigDecimal totalRevenue;
        private long totalProducts;
        private long totalCategories;
        private long totalUsers;
        private long processingOrders;
        private long deliveredOrders;
        private long cancelledOrders;
        private long lowStockCount;
        private List<ProductResponse> lowStockProducts;
        private List<OrderResponse> recentOrders;

        public Builder totalOrders(long totalOrders) { this.totalOrders = totalOrders; return this; }
        public Builder totalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; return this; }
        public Builder totalProducts(long totalProducts) { this.totalProducts = totalProducts; return this; }
        public Builder totalCategories(long totalCategories) { this.totalCategories = totalCategories; return this; }
        public Builder totalUsers(long totalUsers) { this.totalUsers = totalUsers; return this; }
        public Builder processingOrders(long processingOrders) { this.processingOrders = processingOrders; return this; }
        public Builder deliveredOrders(long deliveredOrders) { this.deliveredOrders = deliveredOrders; return this; }
        public Builder cancelledOrders(long cancelledOrders) { this.cancelledOrders = cancelledOrders; return this; }
        public Builder lowStockCount(long lowStockCount) { this.lowStockCount = lowStockCount; return this; }
        public Builder lowStockProducts(List<ProductResponse> lowStockProducts) { this.lowStockProducts = lowStockProducts; return this; }
        public Builder recentOrders(List<OrderResponse> recentOrders) { this.recentOrders = recentOrders; return this; }

        public DashboardStatsResponse build() {
            return new DashboardStatsResponse(totalOrders, totalRevenue, totalProducts, totalCategories, totalUsers,
                    processingOrders, deliveredOrders, cancelledOrders, lowStockCount, lowStockProducts, recentOrders);
        }
    }
}
