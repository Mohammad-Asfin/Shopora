package com.shopora.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Map;

/**
 * Single authoritative backend pricing calculation rules (aligned with frontend pricing.js).
 */
public final class PricingRules {

    public static final BigDecimal FREE_DELIVERY_THRESHOLD = BigDecimal.valueOf(499);
    public static final BigDecimal STANDARD_DELIVERY_FEE = BigDecimal.valueOf(49);
    public static final BigDecimal EXPRESS_DELIVERY_FEE = BigDecimal.valueOf(99);

    private static final Map<String, CouponRule> COUPONS = Map.of(
            "SHOPORA10", new CouponRule(true, BigDecimal.valueOf(10), BigDecimal.valueOf(5000), BigDecimal.valueOf(1000)),
            "SAVE500", new CouponRule(false, BigDecimal.valueOf(500), BigDecimal.valueOf(500), BigDecimal.valueOf(2000))
    );

    private PricingRules() {}

    public static BigDecimal calculateDeliveryFee(BigDecimal subtotal, String deliveryMethod) {
        if (subtotal == null || subtotal.compareTo(BigDecimal.ZERO) <= 0) {
            return BigDecimal.ZERO;
        }
        if (deliveryMethod != null && deliveryMethod.toLowerCase().contains("express")) {
            return EXPRESS_DELIVERY_FEE;
        }
        if (subtotal.compareTo(FREE_DELIVERY_THRESHOLD) >= 0) {
            return BigDecimal.ZERO;
        }
        return STANDARD_DELIVERY_FEE;
    }

    public static BigDecimal calculateCouponDiscount(String couponCode, BigDecimal subtotal) {
        if (couponCode == null || couponCode.isBlank() || subtotal == null) {
            return BigDecimal.ZERO;
        }
        CouponRule rule = COUPONS.get(couponCode.trim().toUpperCase());
        if (rule == null || subtotal.compareTo(rule.minSubtotal()) < 0) {
            return BigDecimal.ZERO;
        }
        if (rule.isPercent()) {
            BigDecimal computed = subtotal.multiply(rule.value())
                    .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
            return computed.min(rule.maxDiscount());
        }
        return rule.value().min(subtotal);
    }

    public static BigDecimal calculateTotal(BigDecimal subtotal, BigDecimal couponDiscount, BigDecimal deliveryFee) {
        BigDecimal safeSub = subtotal != null ? subtotal : BigDecimal.ZERO;
        BigDecimal safeDisc = couponDiscount != null ? couponDiscount : BigDecimal.ZERO;
        BigDecimal safeDel = deliveryFee != null ? deliveryFee : BigDecimal.ZERO;
        BigDecimal total = safeSub.subtract(safeDisc).add(safeDel);
        return total.compareTo(BigDecimal.ZERO) < 0 ? BigDecimal.ZERO : total;
    }

    private record CouponRule(boolean isPercent, BigDecimal value, BigDecimal maxDiscount, BigDecimal minSubtotal) {}
}
