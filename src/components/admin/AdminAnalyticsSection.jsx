import React, { useMemo } from 'react';
import { formatINR } from '../../utils/pricing';
import SalesOverviewChart from './SalesOverviewChart';

export default function AdminAnalyticsSection({
  filteredOrders,
  products,
  metrics,
  rangeLabel,
  rangeDays,
}) {
  const activeOrders = useMemo(
    () => filteredOrders.filter((o) => o.status !== 'Cancelled'),
    [filteredOrders]
  );

  const topProducts = useMemo(() => {
    const map = new Map();
    for (const order of activeOrders) {
      for (const item of order.items || []) {
        const key = item.productId || item.name;
        const prev = map.get(key) || {
          name: item.name,
          units: 0,
          revenue: 0,
        };
        const qty = Number(item.quantity || 1);
        prev.units += qty;
        prev.revenue += Number(item.price || 0) * qty;
        map.set(key, prev);
      }
    }
    return Array.from(map.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [activeOrders]);

  const categorySales = useMemo(() => {
    const productCatMap = new Map(products.map((p) => [p.id, p.category]));
    const totals = new Map();
    for (const order of activeOrders) {
      for (const item of order.items || []) {
        const cat = productCatMap.get(item.productId) || 'other';
        const rev = Number(item.price || 0) * Number(item.quantity || 1);
        totals.set(cat, (totals.get(cat) || 0) + rev);
      }
    }
    const maxRev = Math.max(1, ...Array.from(totals.values()));
    return Array.from(totals.entries())
      .map(([category, revenue]) => ({
        category,
        revenue,
        pct: Math.round((revenue / maxRev) * 100),
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [activeOrders, products]);

  return (
    <div className="space-y-5">
      {/* Order Status Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[13px] font-medium text-[#6B7280] dark:text-slate-400">
            Delivered orders
          </div>
          <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1">
            {metrics.deliveredCount}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[13px] font-medium text-[#6B7280] dark:text-slate-400">
            Processing / Shipped orders
          </div>
          <div className="text-2xl font-bold text-indigo-700 dark:text-indigo-400 mt-1">
            {metrics.processingCount}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[13px] font-medium text-[#6B7280] dark:text-slate-400">
            Cancelled orders
          </div>
          <div className="text-2xl font-bold text-red-700 dark:text-red-400 mt-1">
            {metrics.cancelledCount}
          </div>
        </div>
      </div>

      {/* Revenue Trend Chart */}
      <SalesOverviewChart
        orders={filteredOrders}
        rangeLabel={rangeLabel}
        rangeDays={rangeDays}
      />

      {/* Top Products & Sales by Category */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Top-Selling Products
          </h2>
          {topProducts.length === 0 ? (
            <p className="text-xs text-gray-500 dark:text-slate-400 py-6 text-center">
              No completed or active order items in the selected date range.
            </p>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-slate-800">
              {topProducts.map((tp) => (
                <div key={tp.name} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{tp.name}</p>
                    <p className="text-gray-500 dark:text-slate-400">{tp.units} units sold</p>
                  </div>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">
                    {formatINR(tp.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Sales by Category
          </h2>
          {categorySales.length === 0 ? (
            <p className="text-xs text-gray-500 dark:text-slate-400 py-6 text-center">
              No category sales data in the selected date range.
            </p>
          ) : (
            <div className="space-y-3">
              {categorySales.map((cs) => (
                <div key={cs.category} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="capitalize font-semibold text-gray-800 dark:text-slate-200">
                      {cs.category}
                    </span>
                    <span className="font-bold text-gray-900 dark:text-white">
                      {formatINR(cs.revenue)}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${cs.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
