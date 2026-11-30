import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, ArrowLeft, ArrowRight, PackageOpen } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/pricing';
import OrderDetailsPanel from '../components/orders/OrderDetailsPanel';
import Footer from '../components/layout/Footer';

const STATUS_TABS = [
  { id: 'all', label: 'All Orders' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'processing', label: 'Processing' },
  { id: 'cancelled', label: 'Cancelled' },
];

const PROCESSING_STATUSES = new Set([
  'processing',
  'confirmed',
  'packed',
  'shipped',
  'out for delivery',
]);

function getStatusCategory(status) {
  const norm = String(status || '').trim().toLowerCase();
  if (norm === 'delivered') return 'delivered';
  if (norm === 'cancelled' || norm === 'canceled') return 'cancelled';
  if (PROCESSING_STATUSES.has(norm)) return 'processing';
  return 'unknown';
}

function getStatusBadgeClasses(status) {
  const cat = getStatusCategory(status);
  if (cat === 'delivered') {
    return 'bg-green-50 dark:bg-green-950/60 text-green-700 dark:text-green-300 border-green-200 dark:border-green-900/60';
  }
  if (cat === 'processing') {
    return 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900/60';
  }
  if (cat === 'cancelled') {
    return 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-red-200 dark:border-red-900/60';
  }
  return 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 border-gray-200 dark:border-slate-700';
}

export default function MyOrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { orders } = useStore();

  const activeTab = searchParams.get('status') || 'all';
  const selectedOrderId = searchParams.get('order') || '';

  const selectedOrder = useMemo(() => {
    if (!selectedOrderId) return null;
    return orders.find(
      (o) => o.id === selectedOrderId || o.orderNumber === selectedOrderId
    ) || null;
  }, [orders, selectedOrderId]);

  const filteredOrders = useMemo(() => {
    if (activeTab === 'all') return orders;
    return orders.filter((o) => getStatusCategory(o.status) === activeTab);
  }, [orders, activeTab]);

  function handleTabChange(tabId) {
    const next = new URLSearchParams(searchParams);
    next.delete('order');
    if (tabId === 'all') next.delete('status');
    else next.set('status', tabId);
    setSearchParams(next);
  }

  function handleViewDetails(orderId) {
    const next = new URLSearchParams(searchParams);
    next.set('order', orderId);
    setSearchParams(next);
  }

  function handleBackToOrders() {
    const next = new URLSearchParams(searchParams);
    next.delete('order');
    setSearchParams(next);
  }

  return (
    <main id="main-content" className="bg-gray-50 dark:bg-slate-950 flex-1 transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 space-y-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400">
          <Link to="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
            Home
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          {selectedOrder ? (
            <>
              <button
                type="button"
                onClick={handleBackToOrders}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
              >
                My Orders
              </button>
              <ChevronRight size={13} aria-hidden="true" />
              <span className="font-medium text-gray-900 dark:text-slate-100">
                {selectedOrder.orderNumber}
              </span>
            </>
          ) : (
            <span className="font-medium text-gray-900 dark:text-slate-100">My Orders</span>
          )}
        </nav>

        {selectedOrder ? (
          /* ── Selected Order Detail View ───────────────────────────────── */
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <button
                type="button"
                onClick={handleBackToOrders}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <ArrowLeft size={14} />
                Back to My Orders
              </button>
              {selectedOrder.estimatedDelivery && (
                <span className="text-xs text-gray-500 dark:text-slate-400">
                  Estimated Delivery (Mock): <strong className="text-gray-800 dark:text-slate-200">{selectedOrder.estimatedDelivery}</strong>
                </span>
              )}
            </div>

            <OrderDetailsPanel order={selectedOrder} showTimeline />
          </div>
        ) : (
          /* ── Orders List View (Screen 7) ──────────────────────────────── */
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                My Orders
              </h1>
              <span className="text-xs text-gray-500 dark:text-slate-400">
                {filteredOrders.length} {filteredOrders.length === 1 ? 'order' : 'orders'}
              </span>
            </div>

            {/* Status Filter Tabs */}
            <div
              role="tablist"
              aria-label="Order status filters"
              className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-gray-200 dark:border-slate-800"
            >
              {STATUS_TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleTabChange(tab.id)}
                    className={`shrink-0 px-3.5 py-2 text-xs sm:text-sm font-semibold border-b-2 transition ${
                      active
                        ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                        : 'border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Orders List or Empty State */}
            {filteredOrders.length === 0 ? (
              <section
                aria-label="No orders"
                className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-10 sm:p-14 text-center flex flex-col items-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-slate-800 flex items-center justify-center mb-4">
                  <PackageOpen size={28} className="text-indigo-600 dark:text-indigo-400" />
                </div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1.5">
                  {orders.length === 0 ? 'No orders yet' : 'No matching orders'}
                </h2>
                <p className="text-sm text-gray-500 dark:text-slate-400 max-w-sm mb-6">
                  {orders.length === 0
                    ? 'You have not placed any orders yet. Explore our products to start shopping.'
                    : 'No orders match the selected status filter.'}
                </p>
                {orders.length === 0 ? (
                  <Link
                    to="/products"
                    className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
                  >
                    Start Shopping
                    <ArrowRight size={15} />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('all')}
                    className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
                  >
                    Show All Orders
                  </button>
                )}
              </section>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((order) => {
                  const items = order.items || [];
                  const totalQty = items.reduce((s, it) => s + (Number(it.quantity) || 1), 0);
                  const firstItem = items[0];

                  return (
                    <article
                      key={order.id}
                      className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-800/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
                    >
                      {/* Left: Preview Thumbnail + Order Info */}
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        <div className="w-16 h-16 shrink-0 rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700 p-1.5 flex items-center justify-center overflow-hidden">
                          <img
                            src={firstItem?.image || '/images/brand/shopora-mark.svg'}
                            alt={firstItem?.name || order.orderNumber}
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = '/images/brand/shopora-mark.svg';
                            }}
                          />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <span className="text-sm font-bold text-gray-900 dark:text-white">
                              {order.orderNumber}
                            </span>
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getStatusBadgeClasses(
                                order.status
                              )}`}
                            >
                              {order.status || 'Unknown'}
                            </span>
                          </div>

                          <div className="text-xs text-gray-500 dark:text-slate-400">
                            {order.date} • {totalQty} {totalQty === 1 ? 'item' : 'items'}
                          </div>

                          {/* Compact item & variant preview */}
                          <div className="text-xs text-gray-700 dark:text-slate-300 space-y-0.5 pt-0.5">
                            {items.slice(0, 2).map((it, idx) => (
                              <div key={`${it.productId || it.name}-${idx}`} className="truncate">
                                <span className="font-medium">{it.name}</span>
                                {(it.selectedColor || it.selectedStorage) && (
                                  <span className="text-gray-500 dark:text-slate-400">
                                    {' '}
                                    ({[it.selectedColor, it.selectedStorage].filter(Boolean).join(', ')})
                                  </span>
                                )}
                                <span className="text-gray-500 dark:text-slate-400"> × {it.quantity}</span>
                              </div>
                            ))}
                            {items.length > 2 && (
                              <div className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
                                +{items.length - 2} more {items.length - 2 === 1 ? 'item' : 'items'}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right: Total + View Details */}
                      <div className="flex items-center justify-between sm:justify-end gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-slate-800 shrink-0">
                        <div className="sm:text-right">
                          <div className="text-[10px] text-gray-400 uppercase tracking-wide">
                            Total
                          </div>
                          <div className="text-base font-bold text-gray-900 dark:text-white tabular-nums">
                            {formatINR(order.total)}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleViewDetails(order.id)}
                          className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition active:scale-95"
                        >
                          View Details
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        <Footer />
      </div>
    </main>
  );
}
