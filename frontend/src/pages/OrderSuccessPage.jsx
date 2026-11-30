import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  Package,
  Truck,
  MapPin,
  CreditCard,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/pricing';
import Footer from '../components/layout/Footer';

const DEFAULT_STEPS = [
  { step: 'Confirmed', date: null, completed: true, current: true },
  { step: 'Packed', date: null, completed: false, current: false },
  { step: 'Shipped', date: null, completed: false, current: false },
  { step: 'Out for Delivery', date: null, completed: false, current: false },
  { step: 'Delivered', date: null, completed: false, current: false },
];

export default function OrderSuccessPage() {
  const { lastOrder, orders } = useStore();
  const [showDetails, setShowDetails] = useState(false);

  // Use persisted lastOrder snapshot (or latest placed order if available)
  const order = lastOrder || (orders?.length > 0 && orders[0]?.id?.startsWith('order-sho') ? null : null);

  if (!order) {
    return (
      <main id="main-content" className="bg-gray-50 dark:bg-slate-950 flex-1 flex flex-col">
        <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-16 flex-1 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-slate-800 flex items-center justify-center mb-4">
            <ShoppingBag size={28} className="text-indigo-600 dark:text-indigo-400" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            No recent order found
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 max-w-sm mb-6">
            Place an order from your cart or via Buy Now to view your order confirmation and tracking status.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
          >
            Continue Shopping
            <ArrowRight size={15} />
          </Link>
        </div>
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pb-4">
          <Footer />
        </div>
      </main>
    );
  }

  const steps = order.trackingSteps?.length ? order.trackingSteps : DEFAULT_STEPS;
  const totalItems = (order.items || []).reduce((sum, it) => sum + (Number(it.quantity) || 1), 0);

  function handleToggleDetails() {
    setShowDetails((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => {
          document.getElementById('order-details-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
      }
      return next;
    });
  }

  return (
    <main id="main-content" className="bg-gray-50 dark:bg-slate-950 flex-1 transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* ── Main Success Card (Screen 6) ───────────────────────────────── */}
        <section
          aria-label="Order confirmation"
          className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 text-center shadow-sm space-y-6"
        >
          {/* Green Check Icon */}
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-green-500 text-white flex items-center justify-center shadow-md mb-4">
              <Check size={34} strokeWidth={2.75} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Order Placed Successfully!
            </h1>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
              Thank you for shopping with Shopora.
            </p>
          </div>

          {/* Order ID & Estimated Delivery Box */}
          <div className="max-w-xl mx-auto bg-gray-50 dark:bg-slate-800/70 border border-gray-200 dark:border-slate-700 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
            <div>
              <div className="text-[11px] font-medium text-gray-500 dark:text-slate-400">
                Order ID
              </div>
              <div className="text-base font-bold text-gray-900 dark:text-white mt-0.5">
                {order.orderNumber}
              </div>
              <div className="text-[11px] text-gray-500 dark:text-slate-400 mt-0.5">
                Placed on {order.date} • {totalItems} {totalItems === 1 ? 'item' : 'items'}
              </div>
            </div>

            <div className="sm:text-right">
              <div className="text-[11px] font-medium text-gray-500 dark:text-slate-400">
                Estimated Delivery (Mock)
              </div>
              <div className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">
                {order.estimatedDelivery}
              </div>
              {order.deliveryMethod && (
                <div className="text-[11px] text-gray-500 dark:text-slate-400 mt-0.5">
                  {order.deliveryMethod}
                </div>
              )}
            </div>
          </div>

          {/* 5-Stage Tracking Timeline */}
          <div className="pt-2">
            <ol
              aria-label="Order tracking timeline"
              className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 sm:gap-2 max-w-2xl mx-auto text-left sm:text-center"
            >
              {steps.map((s, idx) => {
                const isCompleted = Boolean(s.completed);
                const isCurrent = Boolean(s.current);
                return (
                  <li
                    key={s.step}
                    className="relative flex sm:flex-col items-center gap-3 sm:gap-2 flex-1"
                  >
                    {/* Connector line (desktop) */}
                    {idx > 0 && (
                      <span
                        aria-hidden="true"
                        className={`hidden sm:block absolute top-4 right-1/2 w-full h-0.5 -z-0 ${
                          isCompleted ? 'bg-green-500' : 'bg-gray-200 dark:bg-slate-700'
                        }`}
                      />
                    )}

                    {/* Node */}
                    <span
                      className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 ${
                        isCompleted
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : isCurrent
                          ? 'bg-indigo-50 dark:bg-indigo-950 border-indigo-600 text-indigo-600'
                          : 'bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-700 text-gray-400'
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 size={16} /> : <span className="w-2 h-2 rounded-full bg-current" />}
                    </span>

                    <div className="min-w-0">
                      <div
                        className={`text-xs font-semibold ${
                          isCompleted || isCurrent
                            ? 'text-gray-900 dark:text-white'
                            : 'text-gray-400 dark:text-slate-500'
                        }`}
                      >
                        {s.step}
                      </div>
                      {s.date && (
                        <div className="text-[10px] text-gray-500 dark:text-slate-400 mt-0.5">
                          {s.date}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>

            <p className="text-[11px] text-gray-400 mt-4">
              Demo tracking timeline — live carrier tracking is not connected.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleToggleDetails}
              aria-expanded={showDetails}
              aria-controls="order-details-section"
              className="w-full sm:w-auto min-w-[180px] h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition active:scale-95"
            >
              View Order Details
              {showDetails ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            <Link
              to="/products"
              className="w-full sm:w-auto min-w-[180px] h-10 px-5 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-gray-50 dark:hover:bg-slate-800 text-gray-800 dark:text-slate-100 text-sm font-semibold inline-flex items-center justify-center gap-2 transition"
            >
              Continue Shopping
            </Link>
          </div>
        </section>

        {/* ── Expandable Order Details Snapshot ──────────────────────────── */}
        {showDetails && (
          <section
            id="order-details-section"
            aria-label="Order details"
            className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Package size={18} className="text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-base font-bold text-gray-900 dark:text-white">
                  Order Details ({order.orderNumber})
                </h2>
              </div>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300">
                {order.status}
              </span>
            </div>

            {/* Purchased Items Snapshot */}
            <ul className="divide-y divide-gray-100 dark:divide-slate-800">
              {(order.items || []).map((item, idx) => (
                <li key={`${item.productId}-${idx}`} className="py-3 flex items-center gap-3.5">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 rounded-lg bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700 object-contain p-1.5 shrink-0"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/images/brand/shopora-mark.svg';
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {item.name}
                    </div>
                    {(item.selectedColor || item.selectedStorage) && (
                      <div className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                        {item.selectedColor ? `Color: ${item.selectedColor}` : ''}
                        {item.selectedColor && item.selectedStorage ? ' • ' : ''}
                        {item.selectedStorage ? `Option: ${item.selectedStorage}` : ''}
                      </div>
                    )}
                    <div className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                      Qty: {item.quantity} × {formatINR(item.price)}
                    </div>
                  </div>
                  <div className="text-sm font-bold text-gray-900 dark:text-white tabular-nums shrink-0">
                    {formatINR(Math.round(item.price * item.quantity))}
                  </div>
                </li>
              ))}
            </ul>

            {/* Address, Payment & Totals */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-gray-100 dark:border-slate-800 pt-4">
              <div className="space-y-3 text-xs">
                {order.shippingAddress && (
                  <div className="flex items-start gap-2">
                    <MapPin size={15} className="text-gray-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        Delivery Address
                      </div>
                      <div className="text-gray-600 dark:text-slate-300 mt-0.5">
                        {order.shippingAddress.fullName}
                      </div>
                      <div className="text-gray-500 dark:text-slate-400">
                        {order.shippingAddress.address}, {order.shippingAddress.city},{' '}
                        {order.shippingAddress.state} – {order.shippingAddress.postalCode}
                      </div>
                      {order.shippingAddress.phone && (
                        <div className="text-gray-500 dark:text-slate-400">
                          {order.shippingAddress.phone}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-2">
                  <CreditCard size={15} className="text-gray-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">
                      Payment Method
                    </div>
                    <div className="text-gray-600 dark:text-slate-300 mt-0.5">
                      {order.paymentMethod}
                    </div>
                  </div>
                </div>

                {order.deliveryMethod && (
                  <div className="flex items-start gap-2">
                    <Truck size={15} className="text-gray-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        Delivery Method
                      </div>
                      <div className="text-gray-600 dark:text-slate-300 mt-0.5">
                        {order.deliveryMethod}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-gray-50 dark:bg-slate-800/60 rounded-xl p-4 space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between text-gray-600 dark:text-slate-300">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-900 dark:text-white tabular-nums">
                    {formatINR(order.subtotal)}
                  </span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-green-600 dark:text-green-400">
                    <span>Discount</span>
                    <span className="font-semibold tabular-nums">-{formatINR(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600 dark:text-slate-300">
                  <span>Delivery</span>
                  <span className="font-semibold text-gray-900 dark:text-white tabular-nums">
                    {order.delivery === 0 ? 'Free' : formatINR(order.delivery)}
                  </span>
                </div>
                <div className="border-t border-gray-200 dark:border-slate-700 pt-2 flex justify-between font-bold text-gray-900 dark:text-white text-base">
                  <span>Order Total</span>
                  <span className="tabular-nums">{formatINR(order.total)}</span>
                </div>
              </div>
            </div>
          </section>
        )}

        <Footer />
      </div>
    </main>
  );
}
