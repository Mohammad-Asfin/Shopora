package com.shopora.service;

import com.shopora.dto.CartItemRequest;
import com.shopora.dto.CartItemResponse;
import com.shopora.dto.CartResponse;
import com.shopora.entity.CartItem;
import com.shopora.entity.Product;
import com.shopora.entity.User;
import com.shopora.exception.BadRequestException;
import com.shopora.exception.ResourceNotFoundException;
import com.shopora.repository.CartItemRepository;
import com.shopora.repository.ProductRepository;
import com.shopora.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class CartService {

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional(readOnly = true)
    public CartResponse getCart(Long userId) {
        return getCart(userId, null);
    }

    @Transactional(readOnly = true)
    public CartResponse getCart(Long userId, String couponCode) {
        List<CartItem> items = cartItemRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return buildCartResponse(items, couponCode);
    }

    @Transactional
    public CartResponse addToCart(Long userId, CartItemRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + request.getProductId()));

        if (!product.isProductAvailable() || product.getStockQuantity() <= 0) {
            throw new BadRequestException("Product is currently unavailable or out of stock");
        }

        int addQty = request.getQuantity() > 0 ? request.getQuantity() : 1;
        String color = normalizeVariant(request.getSelectedColor());
        String storage = normalizeVariant(request.getSelectedStorage());

        List<CartItem> sameProductItems = cartItemRepository.findByUserIdAndProductIdOrderByCreatedAtDesc(userId, product.getId());
        int currentTotalForProduct = sameProductItems.stream().mapToInt(CartItem::getQuantity).sum();
        int remainingAllowed = product.getStockQuantity() - currentTotalForProduct;
        if (remainingAllowed <= 0) {
            throw new BadRequestException("Maximum available stock (" + product.getStockQuantity() + ") is already in your cart");
        }
        int effectiveAdd = Math.min(addQty, remainingAllowed);

        Optional<CartItem> existingVariant = cartItemRepository.findByUserIdAndProductVariant(
                userId, product.getId(), color, storage
        );

        if (existingVariant.isPresent()) {
            CartItem item = existingVariant.get();
            item.setQuantity(item.getQuantity() + effectiveAdd);
            cartItemRepository.save(item);
        } else {
            CartItem newItem = CartItem.builder()
                    .user(user)
                    .product(product)
                    .quantity(effectiveAdd)
                    .selectedColor(color)
                    .selectedStorage(storage)
                    .build();
            cartItemRepository.save(newItem);
        }

        return getCart(userId);
    }

    @Transactional
    public CartResponse updateQuantity(Long userId, Long cartItemId, int quantity) {
        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found with id: " + cartItemId));

        if (!item.getUser().getId().equals(userId)) {
            throw new BadRequestException("Unauthorized access to cart item");
        }

        if (quantity <= 0) {
            cartItemRepository.delete(item);
        } else {
            Product product = item.getProduct();
            if (!product.isProductAvailable() || product.getStockQuantity() <= 0) {
                throw new BadRequestException("Product is currently unavailable or out of stock");
            }
            List<CartItem> sameProductItems = cartItemRepository.findByUserIdAndProductIdOrderByCreatedAtDesc(userId, product.getId());
            int otherVariantsQty = sameProductItems.stream()
                    .filter(ci -> !ci.getId().equals(item.getId()))
                    .mapToInt(CartItem::getQuantity)
                    .sum();
            if (quantity + otherVariantsQty > product.getStockQuantity()) {
                int maxForRow = Math.max(0, product.getStockQuantity() - otherVariantsQty);
                throw new BadRequestException("Requested quantity exceeds available stock (" + maxForRow + " available for this variant)");
            }
            item.setQuantity(quantity);
            cartItemRepository.save(item);
        }

        return getCart(userId);
    }

    @Transactional
    public CartResponse removeFromCart(Long userId, Long cartItemId) {
        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found with id: " + cartItemId));

        if (!item.getUser().getId().equals(userId)) {
            throw new BadRequestException("Unauthorized access to cart item");
        }

        cartItemRepository.delete(item);
        return getCart(userId);
    }

    @Transactional
    public void clearCart(Long userId) {
        cartItemRepository.deleteByUserId(userId);
    }

    private String normalizeVariant(String val) {
        if (val == null) return null;
        String trimmed = val.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private CartResponse buildCartResponse(List<CartItem> items, String couponCode) {
        List<CartItemResponse> itemResponses = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal totalOriginalPrice = BigDecimal.ZERO;
        int totalItems = 0;

        for (CartItem item : items) {
            Product p = item.getProduct();
            BigDecimal price = p.getPrice();
            BigDecimal origPrice = p.getOriginalPrice() != null ? p.getOriginalPrice() : price;
            int qty = item.getQuantity();

            BigDecimal itemSubtotal = price.multiply(BigDecimal.valueOf(qty));
            BigDecimal itemOriginalSubtotal = origPrice.multiply(BigDecimal.valueOf(qty));

            subtotal = subtotal.add(itemSubtotal);
            totalOriginalPrice = totalOriginalPrice.add(itemOriginalSubtotal);
            totalItems += qty;

            String imgUrl = p.getImageUrl();
            if (p.getImageData() != null && p.getImageData().length > 0) {
                imgUrl = "/api/product/" + p.getId() + "/image";
            }

            itemResponses.add(CartItemResponse.builder()
                    .id(item.getId())
                    .productId(p.getId())
                    .productName(p.getName())
                    .productBrand(p.getBrand())
                    .price(price)
                    .originalPrice(origPrice)
                    .discountPercent(p.getDiscountPercent())
                    .imageUrl(imgUrl)
                    .quantity(qty)
                    .stockQuantity(p.getStockQuantity())
                    .selectedColor(item.getSelectedColor())
                    .selectedStorage(item.getSelectedStorage())
                    .subtotal(itemSubtotal)
                    .build());
        }

        BigDecimal productSavings = totalOriginalPrice.compareTo(subtotal) > 0 ?
                totalOriginalPrice.subtract(subtotal) : BigDecimal.ZERO;

        BigDecimal couponDiscount = PricingRules.calculateCouponDiscount(couponCode, subtotal);
        String appliedCoupon = couponDiscount.compareTo(BigDecimal.ZERO) > 0 ? couponCode.trim().toUpperCase() : null;
        BigDecimal deliveryFee = PricingRules.calculateDeliveryFee(subtotal, "Standard Delivery");
        BigDecimal totalAmount = PricingRules.calculateTotal(subtotal, couponDiscount, deliveryFee);

        return CartResponse.builder()
                .items(itemResponses)
                .totalItems(totalItems)
                .subtotal(subtotal)
                .discount(productSavings)
                .couponDiscount(couponDiscount)
                .appliedCoupon(appliedCoupon)
                .deliveryFee(deliveryFee)
                .totalAmount(totalAmount)
                .build();
    }
}
