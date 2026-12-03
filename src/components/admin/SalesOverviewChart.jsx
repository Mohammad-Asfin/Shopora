import React, { useState, useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import { formatINR } from '../../utils/pricing';

function formatCompactINR(amount) {
  if (amount === 0) return '₹0';
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)}L`;
  }
  if (amount >= 1000) return `₹${Math.round(amount / 1000)}k`;
  return `₹${amount}`;
}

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

function buildSmoothLinePath(points, minY, maxY) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  const clamp = (v) => Math.max(minY, Math.min(maxY, v));
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = clamp(p1.y + (p2.y - p0.y) / 6);
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = clamp(p2.y - (p3.y - p1.y) / 6);
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

function getBucketInfo(dateObj, mode) {
  const y = dateObj.getFullYear();
  const m = dateObj.getMonth();
  const d = dateObj.getDate();

  if (mode === 'month') {
    const sortKey = `${y}-${String(m + 1).padStart(2, '0')}`;
    const label = dateObj.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    return { sortKey, label };
  }

  if (mode === 'week') {
    const dayOfWeek = dateObj.getDay();
    const weekStart = new Date(y, m, d - dayOfWeek);
    const sortKey = `${weekStart.getFullYear()}-${String(weekStart.getMonth() + 1).padStart(2, '0')}-${String(
      weekStart.getDate()
    ).padStart(2, '0')}`;
    const label = `Wk ${weekStart.toLocaleDateString('en-US', { month: 'short', day: '2-digit' })}`;
    return { sortKey, label };
  }

  // Daily bucket
  const sortKey = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const label = dateObj.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
  return { sortKey, label };
}

/**
 * Responsive, accessible inline SVG line chart for "Sales overview".
 * Aggregates non-cancelled orders into daily, weekly, or monthly buckets based on range/density.
 * Connects 2+ genuine data points with a smooth indigo line and subtle gradient area fill.
 */
export default function SalesOverviewChart({ orders = [], rangeLabel = '', rangeDays = null }) {
  const [activeIndex, setActiveIndex] = useState(null);

  const nonCancelled = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'Cancelled')
        .map((o) => ({ ...o, _parsed: new Date(o.date) }))
        .filter((o) => !Number.isNaN(o._parsed.getTime())),
    [orders]
  );

  const bucketMode = useMemo(() => {
    if (nonCancelled.length === 0) return 'day';
    const distinctMonths = new Set(
      nonCancelled.map((o) => `${o._parsed.getFullYear()}-${o._parsed.getMonth()}`)
    ).size;
    const distinctDays = new Set(
      nonCancelled.map((o) => o._parsed.toISOString().slice(0, 10))
    ).size;

    if (rangeDays !== null && rangeDays <= 45) return 'day';
    if (rangeDays !== null && rangeDays <= 180) {
      return distinctDays <= 14 ? 'day' : 'week';
    }
    return distinctMonths >= 3 ? 'month' : 'day';
  }, [nonCancelled, rangeDays]);

  const series = useMemo(() => {
    const map = new Map();
    for (const order of nonCancelled) {
      const { sortKey, label } = getBucketInfo(order._parsed, bucketMode);
      const prev = map.get(sortKey) || { sortKey, label, revenue: 0, count: 0 };
      prev.revenue += Number(order.total) || 0;
      prev.count += 1;
      map.set(sortKey, prev);
    }
    return Array.from(map.values()).sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  }, [nonCancelled, bucketMode]);

  if (series.length === 0) {
    return (
      <section
        aria-labelledby="sales-overview-heading"
        className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between"
      >
        <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
          <h2 id="sales-overview-heading" className="text-base font-semibold text-gray-900 dark:text-white">
            Sales overview
          </h2>
          {rangeLabel && (
            <span className="text-xs font-medium text-gray-500 dark:text-slate-400">
              {rangeLabel}
            </span>
          )}
        </div>
        <div className="flex flex-col items-center justify-center py-10 px-4 text-center border border-dashed border-gray-200 dark:border-slate-800 rounded-xl">
          <BarChart3 size={28} className="text-gray-400 dark:text-slate-500 mb-2" aria-hidden="true" />
          <p className="text-sm font-semibold text-gray-700 dark:text-slate-200">
            No matching mock orders in this range
          </p>
          <p className="text-[13px] text-gray-500 dark:text-slate-400 mt-1">
            Select a broader date range or reset to All time to view order revenue.
          </p>
        </div>
      </section>
    );
  }

  const width = 580;
  const height = 230;
  const padLeft = 56;
  const padRight = 32;
  const padTop = 32;
  const padBottom = 36;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const baselineY = padTop + plotH;

  const maxRev = Math.max(...series.map((d) => d.revenue), 1);
  const { niceMax, ticks } = computeNiceScale(maxRev);

  const yTicks = ticks.map((value) => ({
    value,
    y: baselineY - (value / niceMax) * plotH,
  }));

  const hasLine = series.length >= 2;
  const displayedSpan =
    rangeLabel ||
    (series.length === 1 ? series[0].label : `${series[0].label} – ${series[series.length - 1].label}`);

  const points = series.map((d, idx) => {
    const x =
      series.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (series.length - 1)) * plotW;
    const y = baselineY - (d.revenue / niceMax) * plotH;
    return { ...d, x, y };
  });

  const linePath = hasLine ? buildSmoothLinePath(points, padTop, baselineY) : '';
  const areaPath = hasLine
    ? `${linePath} L ${points[points.length - 1].x} ${baselineY} L ${points[0].x} ${baselineY} Z`
    : '';

  const hovered = activeIndex !== null ? points[activeIndex] : null;
  const peakIndex = points.reduce(
    (best, p, idx) => (p.revenue >= points[best].revenue ? idx : best),
    0
  );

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
            Revenue from {nonCancelled.length} active {nonCancelled.length === 1 ? 'order' : 'orders'}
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
            <span className="text-xs font-medium text-gray-500 dark:text-slate-400">
              {displayedSpan}
            </span>
          )}
        </div>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Sales overview line chart for ${displayedSpan}`}
          className="w-full h-auto select-none"
        >
          <defs>
            <linearGradient id="shoporaSalesGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366F1" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#6366F1" stopOpacity="0.02" />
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

          {/* Connected Smooth Line + Area Fill when 2+ genuine data points exist */}
          {hasLine && (
            <>
              <path d={areaPath} fill="url(#shoporaSalesGrad)" />
              <path
                d={linePath}
                fill="none"
                stroke="#4F46E5"
                strokeWidth="2.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}

          {/* Data Points & Highlighted Labels */}
          {points.map((p, idx) => {
            const isActive = activeIndex === idx;
            const showLabel = isActive || points.length <= 5 || idx === peakIndex;
            return (
              <g key={p.sortKey}>
                {!hasLine && (
                  <line
                    x1={p.x}
                    y1={p.y + 6}
                    x2={p.x}
                    y2={baselineY}
                    stroke="currentColor"
                    strokeDasharray="3 3"
                    className="text-indigo-200 dark:text-indigo-900"
                  />
                )}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isActive ? 7 : 5.5}
                  fill={isActive ? '#4338CA' : '#4F46E5'}
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  tabIndex={0}
                  role="button"
                  aria-label={`${p.label}: ${formatINR(p.revenue)} from ${p.count} orders`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                  onFocus={() => setActiveIndex(idx)}
                  onBlur={() => setActiveIndex(null)}
                  className="cursor-pointer transition-all focus:outline-none"
                />
                {showLabel && (
                  <g>
                    <rect
                      x={p.x - 34}
                      y={p.y - 28}
                      width={68}
                      height={18}
                      rx={5}
                      className="fill-indigo-50 dark:fill-indigo-950/90 stroke-indigo-200 dark:stroke-indigo-800"
                      strokeWidth="1"
                    />
                    <text
                      x={p.x}
                      y={p.y - 16}
                      textAnchor="middle"
                      className="fill-indigo-700 dark:fill-indigo-300 text-[10.5px] font-semibold"
                    >
                      {formatINR(p.revenue)}
                    </text>
                  </g>
                )}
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
        </svg>
      </div>

      {!hasLine && (
        <p className="text-[12.5px] text-gray-500 dark:text-slate-400 mt-2">
          Only 1 order date in this period. Add more orders or widen the range to plot a connecting trend line.
        </p>
      )}

      {/* Screen-reader accessible data summary */}
      <table className="sr-only">
        <caption>Sales Overview</caption>
        <thead>
          <tr>
            <th>Period</th>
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
