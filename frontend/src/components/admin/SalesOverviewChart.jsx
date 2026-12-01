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
  const label = parsed.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  return { sortKey: `${year}-${month}`, label };
}

function formatCompactINR(amount) {
  if (amount === 0) return '₹0';
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)}L`;
  }
  if (amount >= 1000) return `₹${Math.round(amount / 1000)}k`;
  return `₹${amount}`;
}

/**
 * Computes clean, evenly spaced Y-axis ticks (e.g. ₹0, ₹50k, ₹1L, ₹1.5L).
 */
function computeNiceScale(maxValue) {
  if (maxValue <= 0) return { niceMax: 50000, ticks: [0, 25000, 50000] };
  const targetSteps = 3;
  const rawStep = maxValue / targetSteps;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const residual = rawStep / magnitude;
  let niceStep;
  if (residual <= 1) niceStep = 1 * magnitude;
  else if (residual <= 2) niceStep = 2 * magnitude;
  else if (residual <= 2.5) niceStep = 2.5 * magnitude;
  else if (residual <= 5) niceStep = 5 * magnitude;
  else niceStep = 10 * magnitude;

  const stepsCount = Math.ceil(maxValue / niceStep);
  const niceMax = stepsCount * niceStep;
  const ticks = [];
  for (let i = 0; i <= stepsCount; i++) {
    ticks.push(i * niceStep);
  }
  return { niceMax, ticks };
}

/**
 * Responsive, accessible inline SVG chart for "Sales Overview".
 * Uses bars when fewer than 3 months of data exist, and a trend line when 3+ months exist.
 */
export default function SalesOverviewChart({ orders = [] }) {
  const [activeIndex, setActiveIndex] = useState(null);

  const series = useMemo(() => {
    const map = new Map();
    for (const order of orders) {
      if (order.status === 'Cancelled') continue;
      const { sortKey, label } = parseOrderMonth(order.date);
      const prev = map.get(sortKey) || { sortKey, label, revenue: 0, count: 0 };
      prev.revenue += Number(order.total) || 0;
      prev.count += 1;
      map.set(sortKey, prev);
    }
    return Array.from(map.values()).sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  }, [orders]);

  const nonCancelledCount = useMemo(
    () => orders.filter((o) => o.status !== 'Cancelled').length,
    [orders]
  );

  if (series.length === 0) {
    return (
      <section
        aria-labelledby="sales-overview-heading"
        className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between"
      >
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 id="sales-overview-heading" className="text-base font-semibold text-gray-900 dark:text-white">
            Sales overview
          </h2>
        </div>
        <div className="flex flex-col items-center justify-center py-10 px-4 text-center border border-dashed border-gray-200 dark:border-slate-800 rounded-xl">
          <BarChart3 size={28} className="text-gray-400 dark:text-slate-500 mb-2" aria-hidden="true" />
          <p className="text-sm font-semibold text-gray-700 dark:text-slate-200">
            No sales data for this period
          </p>
          <p className="text-[13px] text-gray-500 dark:text-slate-400 mt-1">
            Select a broader date range to view monthly revenue.
          </p>
        </div>
      </section>
    );
  }

  const width = 580;
  const height = 220;
  const padLeft = 56;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 36;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxRev = Math.max(...series.map((d) => d.revenue), 1);
  const { niceMax, ticks } = computeNiceScale(maxRev);

  const yTicks = ticks.map((value) => ({
    value,
    y: padTop + plotH - (value / niceMax) * plotH,
  }));

  const isSparse = series.length < 3;
  const dateRangeLabel =
    series.length === 1
      ? series[0].label
      : `${series[0].label} – ${series[series.length - 1].label}`;

  const points = series.map((d, idx) => {
    const x = isSparse
      ? padLeft + ((idx + 0.5) / series.length) * plotW
      : padLeft + (idx / (series.length - 1)) * plotW;
    const y = padTop + plotH - (d.revenue / niceMax) * plotH;
    return { ...d, x, y };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath =
    !isSparse
      ? `${linePath} L ${points[points.length - 1].x} ${padTop + plotH} L ${points[0].x} ${padTop + plotH} Z`
      : '';

  const hovered = activeIndex !== null ? points[activeIndex] : null;
  const barWidth = Math.min(96, Math.max(48, plotW / (series.length * 2.2)));

  return (
    <section
      aria-labelledby="sales-overview-heading"
      className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between"
    >
      <div className="flex items-start justify-between gap-3 mb-3 flex-wrap">
        <div>
          <h2 id="sales-overview-heading" className="text-base font-semibold text-gray-900 dark:text-white">
            Sales overview
          </h2>
          <p className="text-[13px] text-gray-500 dark:text-slate-400">
            Monthly revenue from {nonCancelledCount} active {nonCancelledCount === 1 ? 'order' : 'orders'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {hovered ? (
            <div
              role="status"
              className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
            >
              {hovered.label}: {formatINR(hovered.revenue)} ({hovered.count}{' '}
              {hovered.count === 1 ? 'order' : 'orders'})
            </div>
          ) : (
            <span className="text-[13px] font-medium text-gray-500 dark:text-slate-400">
              {dateRangeLabel}
            </span>
          )}
        </div>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Monthly sales overview ${isSparse ? 'bar' : 'trend'} chart for ${dateRangeLabel}`}
          className="w-full h-auto select-none"
        >
          <defs>
            <linearGradient id="shoporaSalesGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.22" />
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
              />
              <text
                x={padLeft - 10}
                y={t.y + 4}
                textAnchor="end"
                className="fill-gray-500 dark:fill-slate-400 text-[11px] font-medium"
              >
                {formatCompactINR(t.value)}
              </text>
            </g>
          ))}

          {isSparse ? (
            /* Discrete Bars when < 3 months of data */
            points.map((p, idx) => {
              const barH = Math.max(4, padTop + plotH - p.y);
              const barX = p.x - barWidth / 2;
              const isActive = activeIndex === idx;
              const fill =
                idx === points.length - 1
                  ? isActive
                    ? '#4338CA'
                    : '#4F46E5'
                  : isActive
                    ? '#818CF8'
                    : '#A5B4FC';

              return (
                <g key={p.sortKey}>
                  <rect
                    x={barX}
                    y={p.y}
                    width={barWidth}
                    height={barH}
                    rx={6}
                    fill={fill}
                    tabIndex={0}
                    role="button"
                    aria-label={`${p.label}: ${formatINR(p.revenue)} from ${p.count} orders`}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onMouseLeave={() => setActiveIndex(null)}
                    onFocus={() => setActiveIndex(idx)}
                    onBlur={() => setActiveIndex(null)}
                    className="cursor-pointer transition-colors focus:outline-none"
                  />
                  <text
                    x={p.x}
                    y={p.y - 7}
                    textAnchor="middle"
                    className="fill-gray-700 dark:fill-slate-200 text-[11.5px] font-semibold"
                  >
                    {formatINR(p.revenue)}
                  </text>
                  <text
                    x={p.x}
                    y={height - 10}
                    textAnchor="middle"
                    className="fill-gray-500 dark:fill-slate-400 text-[11.5px] font-medium"
                  >
                    {p.label}
                  </text>
                </g>
              );
            })
          ) : (
            /* Line + Area Chart when 3+ months of data exist */
            <>
              <path d={areaPath} fill="url(#shoporaSalesGrad)" />
              <path
                d={linePath}
                fill="none"
                stroke="#4F46E5"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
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
                      className="fill-gray-500 dark:fill-slate-400 text-[11px] font-medium"
                    >
                      {p.label}
                    </text>
                  </g>
                );
              })}
            </>
          )}
        </svg>
      </div>

      {isSparse && (
        <p className="text-[12.5px] text-gray-500 dark:text-slate-400 mt-2">
          Only {series.length} {series.length === 1 ? 'month' : 'months'} of data in this range. A trend line will appear once there are 3 or more.
        </p>
      )}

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
