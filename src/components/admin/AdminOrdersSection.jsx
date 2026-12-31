import React, { useMemo, useState } from 'react';
import { Search, Eye, Printer, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../utils/pricing';
import { ConfirmDialog, ToastBanner, ORDER_STATUS_BADGE_MAP } from './AdminSharedUI';

const ALLOWED_NEXT_STATUS = {
  Processing: ['Shipped', 'Delivered'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
};

export default function AdminOrdersSection({ filteredOrders }) {
  const { updateOrderStatus } = useStore();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');
  const [notice, setNotice] = useState(null);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusNote, setStatusNote] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);

  const visibleOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = filteredOrders.filter((o) => {
      const custName = String(o.shippingAddress?.fullName || '').toLowerCase();
      if (
        q &&
        !String(o.orderNumber || '').toLowerCase().includes(q) &&
        !custName.includes(q)
      ) {
        return false;
      }
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      return true;
    });

    list = [...list];
    switch (sortBy) {
      case 'date-asc':
        list.sort((a, b) => new Date(a.date) - new Date(b.date));
        break;
      case 'amount-desc':
        list.sort((a, b) => Number(b.total || 0) - Number(a.total || 0));
        break;
      case 'amount-asc':
        list.sort((a, b) => Number(a.total || 0) - Number(b.total || 0));
        break;
      case 'date-desc':
      default:
        list.sort((a, b) => new Date(b.date) - new Date(a.date));
        break;
    }
    return list;
  }, [filteredOrders, query, statusFilter, sortBy]);

  // Keep modal order synced with StoreContext
  const activeOrder = useMemo(
    () =>
      selectedOrder
        ? filteredOrders.find((o) => o.id === selectedOrder.id) || selectedOrder
        : null,
    [selectedOrder, filteredOrders]
  );

  const handleStatusChange = async (orderId, nextStatus) => {
    const res = await updateOrderStatus(orderId, nextStatus, statusNote.trim());
    if (!res.ok) {
      setNotice({ type: 'error', text: res.error });
      return;
    }
    setStatusNote('');
    setNotice({
      type: 'success',
      text: `Order status updated to ${nextStatus}. Customer My Orders & tracking updated.`,
    });
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    const res = await updateOrderStatus(cancelTarget.id, 'Cancelled', 'Cancelled by Admin');
    if (!res.ok) {
      setNotice({ type: 'error', text: res.error });
    } else {
      setNotice({
        type: 'success',
        text: `Order ${cancelTarget.orderNumber} cancelled.`,
      });
    }
    setCancelTarget(null);
  };

  return (
    <div className="space-y-4">
      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      {/* Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search size={15} className="absolute left-3 top-2.5 text-gray-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order ID or customer..."
            aria-label="Search orders"
            className="w-full h-9 pl-9 pr-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by order status"
          className="h-9 px-2.5 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200"
        >
          <option value="all">All Statuses</option>
          <option value="Processing">Processing</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort orders"
          className="h-9 px-2.5 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200"
        >
          <option value="date-desc">Date: Newest First</option>
          <option value="date-asc">Date: Oldest First</option>
          <option value="amount-desc">Amount: High to Low</option>
          <option value="amount-asc">Amount: Low to High</option>
        </select>
      </div>

      {/* Table */}
      <section
        aria-label="Orders management"
        className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden"
      >
        {visibleOrders.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500 dark:text-slate-400">
            No orders match the selected filters or date range.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead className="bg-gray-50 dark:bg-slate-800/70 text-gray-600 dark:text-slate-300 border-b border-gray-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4 font-semibold">Order ID</th>
                  <th className="py-3 px-4 font-semibold">Customer</th>
                  <th className="py-3 px-4 font-semibold">Date</th>
                  <th className="py-3 px-4 font-semibold">Items</th>
                  <th className="py-3 px-4 font-semibold">Payment</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Total</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {visibleOrders.map((order) => {
                  const itemCount =
                    order.items?.reduce((s, i) => s + (i.quantity || 1), 0) || 0;
                  return (
                    <tr key={order.id} className="hover:bg-gray-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-bold text-gray-900 dark:text-white">
                        {order.orderNumber}
                      </td>
                      <td className="py-3 px-4 text-gray-700 dark:text-slate-200">
                        {order.shippingAddress?.fullName || 'Guest Customer'}
                      </td>
                      <td className="py-3 px-4 text-gray-600 dark:text-slate-300">
                        {order.date}
                      </td>
                      <td className="py-3 px-4 text-gray-600 dark:text-slate-300">
                        {itemCount}
                      </td>
                      <td className="py-3 px-4 text-gray-600 dark:text-slate-300">
                        {order.paymentMethod || 'Mock Payment'}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            ORDER_STATUS_BADGE_MAP[order.status] ||
                            'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-bold text-gray-900 dark:text-white text-right">
                        {formatINR(order.total)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 transition"
                        >
                          <Eye size={14} aria-hidden="true" />
                          Manage
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Order Details & Fulfillment Modal */}
      {activeOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-detail-title"
        >
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-xl p-6 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 id="order-detail-title" className="text-lg font-bold text-gray-900 dark:text-white">
                    Order {activeOrder.orderNumber}
                  </h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      ORDER_STATUS_BADGE_MAP[activeOrder.status] || 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {activeOrder.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                  Placed on {activeOrder.date} &middot; {activeOrder.paymentMethod}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-300 dark:border-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800"
                >
                  <Printer size={14} aria-hidden="true" />
                  Print
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  aria-label="Close order details"
                  className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-slate-200"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Shipping Address Snapshot */}
            {activeOrder.shippingAddress && (
              <div className="p-4 rounded-xl bg-gray-50 dark:bg-slate-800/60 border border-gray-100 dark:border-slate-800 text-xs space-y-1">
                <div className="font-bold text-gray-900 dark:text-white">
                  Delivery Address Snapshot
                </div>
                <p className="text-gray-700 dark:text-slate-200 font-medium">
                  {activeOrder.shippingAddress.fullName}
                </p>
                <p className="text-gray-600 dark:text-slate-300">
                  {activeOrder.shippingAddress.address}, {activeOrder.shippingAddress.city},{' '}
                  {activeOrder.shippingAddress.state} – {activeOrder.shippingAddress.postalCode}
                </p>
                {activeOrder.shippingAddress.phone && (
                  <p className="text-gray-500 dark:text-slate-400">
                    Phone: {activeOrder.shippingAddress.phone}
                  </p>
                )}
              </div>
            )}

            {/* Purchased Product Snapshots */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-400">
                Purchased Items Snapshot
              </h4>
              <div className="divide-y divide-gray-100 dark:divide-slate-800 border border-gray-200 dark:border-slate-800 rounded-xl overflow-hidden">
                {(activeOrder.items || []).map((item, idx) => (
                  <div key={`${item.productId}-${idx}`} className="p-3 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-10 h-10 rounded-lg object-contain bg-gray-50 dark:bg-slate-800 p-1 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900 dark:text-white truncate">
                          {item.name}
                        </p>
                        <p className="text-gray-500 dark:text-slate-400">
                          Qty: {item.quantity} &times; {formatINR(item.price)}
                          {item.selectedColor ? ` · ${item.selectedColor}` : ''}
                          {item.selectedStorage ? ` · ${item.selectedStorage}` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="font-bold text-gray-900 dark:text-white shrink-0">
                      {formatINR((item.price || 0) * (item.quantity || 1))}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-slate-800/60 text-xs space-y-1.5">
              <div className="flex justify-between text-gray-600 dark:text-slate-300">
                <span>Subtotal</span>
                <span>{formatINR(activeOrder.subtotal ?? activeOrder.total)}</span>
              </div>
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Discount</span>
                <span>-{formatINR(activeOrder.discount ?? 0)}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-slate-300">
                <span>Delivery</span>
                <span>
                  {activeOrder.delivery ? formatINR(activeOrder.delivery) : 'Free'}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-gray-900 dark:text-white pt-1.5 border-t border-gray-200 dark:border-slate-700">
                <span>Order Total</span>
                <span>{formatINR(activeOrder.total)}</span>
              </div>
            </div>

            {/* Timeline */}
            {Array.isArray(activeOrder.trackingSteps) && activeOrder.trackingSteps.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-400">
                  Order Timeline
                </h4>
                <div className="space-y-1.5">
                  {activeOrder.trackingSteps.map((s, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-gray-50 dark:bg-slate-800/50">
                      <span className="font-semibold text-gray-800 dark:text-slate-200">
                        {s.step}
                      </span>
                      <span className="text-gray-400 dark:text-slate-500">{s.date}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Status Update Actions */}
            {(ALLOWED_NEXT_STATUS[activeOrder.status]?.length > 0 ||
              activeOrder.status === 'Processing' ||
              activeOrder.status === 'Shipped') && (
              <div className="pt-3 border-t border-gray-200 dark:border-slate-800 space-y-3">
                <div>
                  <label htmlFor="order-status-note" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                    Optional Timeline Note
                  </label>
                  <input
                    id="order-status-note"
                    type="text"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="e.g., Dispatched from warehouse"
                    className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {(ALLOWED_NEXT_STATUS[activeOrder.status] || []).map((next) => (
                    <button
                      key={next}
                      type="button"
                      onClick={() => handleStatusChange(activeOrder.id, next)}
                      className="h-9 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
                    >
                      Mark as {next}
                    </button>
                  ))}
                  {(activeOrder.status === 'Processing' || activeOrder.status === 'Shipped') && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(activeOrder)}
                      className="h-9 px-3.5 rounded-xl border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-semibold transition ml-auto"
                    >
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Order"
        message={
          cancelTarget
            ? `Are you sure you want to cancel order ${cancelTarget.orderNumber}? This cannot be undone.`
            : ''
        }
        confirmLabel="Cancel Order"
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
