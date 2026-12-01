import React, { useState, useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import { formatINR } from '../../utils/pricing';

/**
 * Parses an order date string (e.g. "Jan 10, 2024") into a year-month key & label.
 */
function parseOrderMonth(dateStr) {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    return { sortKey: '0000-00', label: 'Unknown' };
  }
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const label = parsed.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
  return { sortKey: `${year}-${month}`, label };
}

function formatCompactINR(amount) {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${Math.round(amount / 1000)}k`;
  return `₹${amount}`;
}

/**
 * Responsive, accessible inline SVG line/area chart for Screen 13 "Sales Overview".
 * Aggregates real revenue and order count by month from StoreContext orders.
 */
export default function SalesOverviewChart({ orders = [] }) {
  const [activeIndex, setActiveIndex] = useState(null);

  const series = useMemo(() => {
    const map = new Map();
    for (const order of orders) {
      const { sortKey, label } = parseOrderMonth(order.date);
      const prev = map.get(sortKey) || { sortKey, label, revenue: 0, count: 0 };
      prev.revenue += Number(order.total) || 0;
      prev.count += 1;
      map.set(sortKey, prev);
    }
    return Array.from(map.values()).sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  }, [orders]);

  if (series.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between h-full">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-bold text-gray-900 dark:text-white">Sales Overview</h2>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center py-10 text-center border border-dashed border-gray-200 dark:border-slate-800 rounded-xl">
          <BarChart3 size={28} className="text-gray-400 dark:text-slate-500 mb-2" aria-hidden="true" />
          <p className="text-sm font-semibold text-gray-700 dark:text-slate-200">
            No sales data for this filter
          </p>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
            Adjust the order filter or place an order to view monthly revenue.
          </p>
        </div>
      </div>
    );
  }

  const width = 520;
  const height = 220;
  const padLeft = 52;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxRev = Math.max(...series.map((d) => d.revenue), 1);
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    value: Math.round(maxRev * ratio),
    y: padTop + plotH - ratio * plotH,
  }));

  const points = series.map((d, idx) => {
    const x =
      series.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (series.length - 1)) * plotW;
    const y = padTop + plotH - (d.revenue / maxRev) * plotH;
    return { ...d, x, y };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x} ${padTop + plotH} L ${points[0].x} ${padTop + plotH} Z`
      : '';

  const hovered = activeIndex !== null ? points[activeIndex] : null;

  return (
    <section
      aria-labelledby="sales-overview-heading"
      className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between"
    >
      <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
        <div>
          <h2 id="sales-overview-heading" className="text-base font-bold text-gray-900 dark:text-white">
            Sales Overview
          </h2>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Monthly revenue from {orders.length} {orders.length === 1 ? 'order' : 'orders'}
          </p>
        </div>
        {hovered && (
          <div className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
            {hovered.label}: {formatINR(hovered.revenue)} ({hovered.count}{' '}
            {hovered.count === 1 ? 'order' : 'orders'})
          </div>
        )}
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Monthly sales overview chart across ${series.length} months`}
          className="w-full h-auto select-none"
        >
          <defs>
            <linearGradient id="shoporaSalesGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines & Y-Axis Labels */}
          {yTicks.map((t, i) => (
            <g key={i}>
              <line
                x1={padLeft}
                y1={t.y}
                x2={width - padRight}
                y2={t.y}
                stroke="currentColor"
                className="text-gray-200 dark:text-slate-800"
                strokeDasharray="3 3"
              />
              <text
                x={padLeft - 8}
                y={t.y + 4}
                textAnchor="end"
                className="fill-gray-400 dark:fill-slate-500 text-[10px]"
              >
                {formatCompactINR(t.value)}
              </text>
            </g>
          ))}

          {/* Area Fill */}
          {areaPath && <path d={areaPath} fill="url(#shoporaSalesGrad)" />}

          {/* Line */}
          {points.length > 1 && (
            <path
              d={linePath}
              fill="none"
              stroke="#4F46E5"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Data Points & X-Axis Labels */}
          {points.map((p, idx) => {
            const isActive = activeIndex === idx;
            return (
              <g key={p.sortKey}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isActive ? 6 : 4.5}
                  fill="#4F46E5"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  tabIndex={0}
                  role="button"
                  aria-label={`${p.label}: ${formatINR(p.revenue)} from ${p.count} orders`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                  onFocus={() => setActiveIndex(idx)}
                  onBlur={() => setActiveIndex(null)}
                  className="cursor-pointer focus:outline-none"
                />
                <text
                  x={p.x}
                  y={height - 10}
                  textAnchor="middle"
                  className="fill-gray-500 dark:fill-slate-400 text-[10px] font-medium"
                >
                  {p.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Screen-reader accessible data summary */}
      <table className="sr-only">
        <caption>Monthly Sales Overview</caption>
        <thead>
          <tr>
            <th>Month</th>
            <th>Orders</th>
            <th>Revenue</th>
          </tr>
        </thead>
        <tbody>
          {series.map((row) => (
            <tr key={row.sortKey}>
              <td>{row.label}</td>
              <td>{row.count}</td>
              <td>{formatINR(row.revenue)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
