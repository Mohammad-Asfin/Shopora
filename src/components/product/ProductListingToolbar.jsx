import React from 'react';
import { SlidersHorizontal } from 'lucide-react';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'rating', label: 'Customer Rating' },
  { value: 'discount', label: 'Highest Discount' },
];

/**
 * ProductListingToolbar – heading, count, mobile filter trigger, and sort selector.
 */
export default function ProductListingToolbar({
  title,
  totalCount,
  sortBy,
  onSortChange,
  onOpenMobileFilters,
  activeFilterCount,
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-200 dark:border-slate-800">
      <div className="flex items-baseline gap-2 flex-wrap">
        <h1 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
          {title}
        </h1>
        <span className="text-xs sm:text-sm text-gray-500 dark:text-slate-400">
          ({totalCount} {totalCount === 1 ? 'product' : 'products'})
        </span>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Mobile filter button */}
        <button
          type="button"
          onClick={onOpenMobileFilters}
          aria-label="Open product filters"
          className="lg:hidden inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 transition"
        >
          <SlidersHorizontal size={14} />
          Filters
          {activeFilterCount > 0 && (
            <span className="ml-0.5 px-1.5 py-0.5 text-[10px] font-bold bg-indigo-600 text-white rounded-full leading-none">
              {activeFilterCount}
            </span>
          )}
        </button>

        {/* Sort selector */}
        <div className="flex items-center gap-2 ml-auto sm:ml-0">
          <label
            htmlFor="sort-select"
            className="text-xs text-gray-500 dark:text-slate-400 whitespace-nowrap"
          >
            Sort by:
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="h-9 pl-3 pr-8 text-xs font-medium rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
