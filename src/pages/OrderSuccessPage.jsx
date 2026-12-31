import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
  ClipboardList,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import OrderDetailsPanel, { OrderTrackingTimeline } from '../components/orders/OrderDetailsPanel';
import Footer from '../components/layout/Footer';

export default function OrderSuccessPage() {
  const { lastOrder } = useStore();
  const [showDetails, setShowDetails] = useState(false);

  const order = lastOrder;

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
              {order.paymentMethod && (
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span className="text-[11px] font-medium text-gray-600 dark:text-slate-300">
                    {order.paymentMethod}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      order.paymentStatus === 'mock_confirmed'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {order.paymentStatus === 'mock_confirmed'
                      ? 'Mock Payment Confirmed'
                      : order.paymentStatus === 'mock_demo'
                      ? 'Simulated / Mock (Unverified)'
                      : 'Payment Pending'}
                  </span>
                </div>
              )}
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
            <OrderTrackingTimeline steps={order.trackingSteps} />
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

            <Link
              to="/orders"
              className="w-full sm:w-auto h-10 px-4 rounded-xl text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition"
            >
              <ClipboardList size={15} />
              My Orders
            </Link>
          </div>
        </section>

        {/* ── Expandable Order Details Snapshot ──────────────────────────── */}
        {showDetails && <OrderDetailsPanel order={order} />}

        <Footer />
      </div>
    </main>
  );
}
