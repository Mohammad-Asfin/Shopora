package com.shopora.dto;

import jakarta.validation.constraints.Min;

public class StockUpdateRequest {

    @Min(value = 0, message = "Stock quantity cannot be negative")
    private Integer stockQuantity;

    @Min(value = 0, message = "Low stock alert threshold cannot be negative")
    private Integer lowStockAlert;

    private Boolean productAvailable;

    public StockUpdateRequest() {}

    public Integer getStockQuantity() { return stockQuantity; }
    public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }

    public Integer getLowStockAlert() { return lowStockAlert; }
    public void setLowStockAlert(Integer lowStockAlert) { this.lowStockAlert = lowStockAlert; }

    public Boolean getProductAvailable() { return productAvailable; }
    public void setProductAvailable(Boolean productAvailable) { this.productAvailable = productAvailable; }
}
