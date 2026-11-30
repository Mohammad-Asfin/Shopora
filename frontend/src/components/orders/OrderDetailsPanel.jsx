import React from 'react';
import { CheckCircle2, Package, MapPin, CreditCard, Truck } from 'lucide-react';
import { formatINR } from '../../utils/pricing';

export const DEFAULT_TRACKING_STEPS = [
  { step: 'Confirmed', date: null, completed: true, current: true },
  { step: 'Packed', date: null, completed: false, current: false },
  { step: 'Shipped', date: null, completed: false, current: false },
  { step: 'Out for Delivery', date: null, completed: false, current: false },
  { step: 'Delivered', date: null, completed: false, current: false },
];

export function OrderTrackingTimeline({ steps = DEFAULT_TRACKING_STEPS }) {
  const list = steps?.length ? steps : DEFAULT_TRACKING_STEPS;
  return (
    <div>
      <ol
        aria-label="Order tracking timeline"
        className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 sm:gap-2 max-w-2xl mx-auto text-left sm:text-center"
      >
        {list.map((s, idx) => {
          const isCompleted = Boolean(s.completed);
          const isCurrent = Boolean(s.current);
          return (
            <li
              key={s.step}
              className="relative flex sm:flex-col items-center gap-3 sm:gap-2 flex-1"
            >
              {idx > 0 && (
                <span
                  aria-hidden="true"
                  className={`hidden sm:block absolute top-4 right-1/2 w-full h-0.5 -z-0 ${
                    isCompleted ? 'bg-green-500' : 'bg-gray-200 dark:bg-slate-700'
                  }`}
                />
              )}
              <span
                className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 ${
                  isCompleted
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : isCurrent
                    ? 'bg-indigo-50 dark:bg-indigo-950 border-indigo-600 text-indigo-600'
                    : 'bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-700 text-gray-400'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 size={16} />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-current" />
                )}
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
      <p className="text-[11px] text-gray-400 mt-4 text-center">
        Demo tracking timeline — live carrier tracking is not connected.
      </p>
    </div>
  );
}

/**
 * Shared order snapshot details card used by OrderSuccessPage and MyOrdersPage.
 */
export default function OrderDetailsPanel({ order, id = 'order-details-section', showTimeline = false }) {
  if (!order) return null;

  return (
    <section
      id={id}
      aria-label="Order details"
      className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex items-center justify-between gap-2 flex-wrap border-b border-gray-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Package size={18} className="text-indigo-600 dark:text-indigo-400" />
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white">
              Order Details ({order.orderNumber})
            </h2>
            {order.date && (
              <p className="text-xs text-gray-500 dark:text-slate-400">Placed on {order.date}</p>
            )}
          </div>
        </div>
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300">
          {order.status || 'Unknown'}
        </span>
      </div>

      {showTimeline && (
        <div className="border-b border-gray-100 dark:border-slate-800 pb-5 pt-1">
          <OrderTrackingTimeline steps={order.trackingSteps} />
        </div>
      )}

      {/* Purchased Items Snapshot */}
      <ul className="divide-y divide-gray-100 dark:divide-slate-800">
        {(order.items || []).map((item, idx) => (
          <li key={`${item.productId || item.name}-${idx}`} className="py-3 flex items-center gap-3.5">
            <img
              src={item.image || '/images/brand/shopora-mark.svg'}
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

          {order.paymentMethod && (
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
          )}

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
  );
}
