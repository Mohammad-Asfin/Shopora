export const FREE_DELIVERY_THRESHOLD = 499;
export const STANDARD_DELIVERY_FEE = 49;
export const EXPRESS_DELIVERY_FEE = 99;

export const MOCK_COUPONS = {
  SHOPORA10: {
    type: 'percent',
    value: 10,
    maxDiscount: 5000,
    minSubtotal: 1000,
    label: '10% off (up to ₹5,000)',
  },
  SAVE500: {
    type: 'flat',
    value: 500,
    minSubtotal: 2000,
    label: '₹500 off orders ₹2,000+',
  },
};

export function formatINR(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

export function calculateCouponDiscount(code, subtotal) {
  if (!code || !MOCK_COUPONS[code]) return 0;
  const rule = MOCK_COUPONS[code];
  if (subtotal < rule.minSubtotal) return 0;
  return rule.type === 'percent'
    ? Math.min(rule.maxDiscount, Math.round((subtotal * rule.value) / 100))
    : rule.value;
}

export function calculateOrderTotals(resolvedItems, appliedCode = null, deliveryMethod = 'standard') {
  let subtotal = 0;
  let originalTotal = 0;
  let itemCount = 0;

  for (const { product, quantity } of resolvedItems) {
    subtotal += Math.round(product.price * quantity);
    const unitOriginal =
      product.originalPrice > product.price ? product.originalPrice : product.price;
    originalTotal += Math.round(unitOriginal * quantity);
    itemCount += quantity;
  }

  const productSavings = Math.max(0, originalTotal - subtotal);
  const couponDiscount = calculateCouponDiscount(appliedCode, subtotal);
  const unlockedFreeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD;

  let deliveryFee = 0;
  if (subtotal > 0) {
    deliveryFee =
      deliveryMethod === 'express'
        ? EXPRESS_DELIVERY_FEE
        : unlockedFreeDelivery
        ? 0
        : STANDARD_DELIVERY_FEE;
  }

  const total = Math.max(0, subtotal - couponDiscount + deliveryFee);

  return {
    itemCount,
    subtotal,
    productSavings,
    couponDiscount,
    deliveryFee,
    unlockedFreeDelivery,
    total,
  };
}
