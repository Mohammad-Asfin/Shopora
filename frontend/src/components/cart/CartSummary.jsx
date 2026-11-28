import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Tag, X, ArrowRight, Truck, Sparkles } from 'lucide-react';

function formatINR(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

const FREE_DELIVERY_THRESHOLD = 499;
const DELIVERY_CHARGE = 49;

const MOCK_COUPONS = {
  SHOPORA10: { type: 'percent', value: 10, maxDiscount: 5000, minSubtotal: 1000, label: '10% off (up to ₹5,000)' },
  SAVE500: { type: 'flat', value: 500, minSubtotal: 2000, label: '₹500 off orders ₹2,000+' },
};

/**
 * CartSummary – Screen 4 Order Summary with delivery progress indicator,
 * product savings callout, mock coupon area, and checkout CTA.
 */
export default function CartSummary({ itemCount, subtotal, productSavings = 0 }) {
  const [couponCode, setCouponCode] = useState('');
  const [appliedCode, setAppliedCode] = useState(null);
  const [couponMsg, setCouponMsg] = useState(null);

  const unlockedFreeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee = subtotal === 0 || unlockedFreeDelivery ? 0 : DELIVERY_CHARGE;
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const deliveryPct = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));

  let couponDiscount = 0;
  if (appliedCode && MOCK_COUPONS[appliedCode]) {
    const rule = MOCK_COUPONS[appliedCode];
    if (subtotal >= rule.minSubtotal) {
      couponDiscount =
        rule.type === 'percent'
          ? Math.min(rule.maxDiscount, Math.round((subtotal * rule.value) / 100))
          : rule.value;
    }
  }

  const total = Math.max(0, subtotal - couponDiscount + deliveryFee);

  function handleApplyCoupon(e) {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();
    if (!code) {
      setCouponMsg({ type: 'error', text: 'Please enter a coupon code.' });
      return;
    }
    if (appliedCode === code) {
      setCouponMsg({ type: 'error', text: `Coupon ${code} is already applied.` });
      return;
    }
    const rule = MOCK_COUPONS[code];
    if (!rule) {
      setCouponMsg({ type: 'error', text: 'Invalid mock coupon. Try SHOPORA10 or SAVE500.' });
      return;
    }
    if (subtotal < rule.minSubtotal) {
      setCouponMsg({
        type: 'error',
        text: `Minimum order of ${formatINR(rule.minSubtotal)} required for ${code}.`,
      });
      return;
    }
    setAppliedCode(code);
    setCouponCode('');
    setCouponMsg({ type: 'success', text: `Applied ${code}: ${rule.label}` });
  }

  function handleRemoveCoupon() {
    setAppliedCode(null);
    setCouponMsg(null);
  }

  return (
    <aside
      aria-label="Order summary"
      className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 sticky top-24"
    >
      <h2 className="text-base font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-slate-800 pb-3">
        Order Summary
      </h2>

      {/* Delivery Progress Indicator (Mock demo rule) */}
      {subtotal > 0 && (
        <div
          aria-label="Delivery progress"
          className={`rounded-xl p-3 space-y-2 border ${
            unlockedFreeDelivery
              ? 'bg-green-50/70 dark:bg-green-950/30 border-green-200 dark:border-green-900/50'
              : 'bg-indigo-50/70 dark:bg-indigo-950/30 border-indigo-100 dark:border-indigo-900/50'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-medium">
            <Truck
              size={14}
              className={
                unlockedFreeDelivery
                  ? 'text-green-600 dark:text-green-400 shrink-0'
                  : 'text-indigo-600 dark:text-indigo-400 shrink-0'
              }
            />
            <span
              className={
                unlockedFreeDelivery
                  ? 'text-green-700 dark:text-green-300'
                  : 'text-indigo-700 dark:text-indigo-300'
              }
            >
              {unlockedFreeDelivery
                ? "You've unlocked free delivery!"
                : `Add ${formatINR(remainingForFree)} more to unlock free delivery.`}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/80 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                unlockedFreeDelivery ? 'bg-green-500' : 'bg-indigo-600'
              }`}
              style={{ width: `${deliveryPct}%` }}
            />
          </div>
          <div className="text-[10px] text-gray-500 dark:text-slate-400">
            Mock demo rule: Free delivery on orders ₹{FREE_DELIVERY_THRESHOLD}+
          </div>
        </div>
      )}

      {/* Breakdown */}
      <div className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between text-gray-600 dark:text-slate-300">
          <span>Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
          <span className="font-semibold text-gray-900 dark:text-white tabular-nums">
            {formatINR(subtotal)}
          </span>
        </div>

        {productSavings > 0 && (
          <div className="flex items-center justify-between text-green-600 dark:text-green-400">
            <span>Product Savings</span>
            <span className="font-semibold tabular-nums">-{formatINR(productSavings)}</span>
          </div>
        )}

        {couponDiscount > 0 && (
          <div className="flex items-center justify-between text-green-600 dark:text-green-400">
            <span>Coupon Discount ({appliedCode})</span>
            <span className="font-semibold tabular-nums">-{formatINR(couponDiscount)}</span>
          </div>
        )}

        <div className="flex items-center justify-between text-gray-600 dark:text-slate-300">
          <span>Delivery</span>
          <span
            className={
              deliveryFee === 0
                ? 'font-semibold text-green-600 dark:text-green-400'
                : 'font-semibold text-gray-900 dark:text-white tabular-nums'
            }
          >
            {deliveryFee === 0 ? 'Free' : formatINR(deliveryFee)}
          </span>
        </div>
      </div>

      {/* Product Savings Banner */}
      {productSavings > 0 && (
        <div className="flex items-center gap-2 text-xs font-medium text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-950/30 border border-green-100 dark:border-green-900/40 rounded-lg px-3 py-2">
          <Sparkles size={13} className="shrink-0" />
          <span>You are saving {formatINR(productSavings)} on these products.</span>
        </div>
      )}

      {/* Final Total */}
      <div className="border-t border-gray-200 dark:border-slate-800 pt-3 flex items-center justify-between">
        <span className="text-base font-bold text-gray-900 dark:text-white">Total</span>
        <span className="text-xl font-extrabold text-gray-900 dark:text-white tabular-nums">
          {formatINR(total)}
        </span>
      </div>

      {/* Mock Coupon Area */}
      <div className="border-t border-gray-100 dark:border-slate-800 pt-3 space-y-2">
        <form onSubmit={handleApplyCoupon} className="flex gap-2">
          <label htmlFor="coupon-input" className="sr-only">
            Coupon code
          </label>
          <input
            id="coupon-input"
            type="text"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            placeholder="Enter coupon code"
            className="flex-1 min-w-0 h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            className="h-9 px-3.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-xs font-semibold transition shrink-0"
          >
            Apply
          </button>
        </form>

        {appliedCode && (
          <div className="flex items-center justify-between bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 text-xs px-2.5 py-1.5 rounded-lg">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Tag size={12} />
              {appliedCode} applied
            </span>
            <button
              type="button"
              onClick={handleRemoveCoupon}
              aria-label="Remove coupon"
              className="hover:text-red-500 transition"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {couponMsg && (
          <p
            className={`text-[11px] ${
              couponMsg.type === 'success'
                ? 'text-green-600 dark:text-green-400'
                : 'text-red-500 dark:text-red-400'
            }`}
          >
            {couponMsg.text}
          </p>
        )}

        <p className="text-[10px] text-gray-400">
          Mock coupons: SHOPORA10, SAVE500
        </p>
      </div>

      {/* Checkout & Continue Shopping */}
      <div className="space-y-2 pt-1">
        <Link
          to="/checkout"
          className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition active:scale-95 shadow-sm"
        >
          Proceed to Checkout
          <ArrowRight size={15} />
        </Link>
        <Link
          to="/products"
          className="w-full h-9 rounded-lg text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 flex items-center justify-center transition"
        >
          Continue Shopping
        </Link>
      </div>
    </aside>
  );
}
