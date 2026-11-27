import React, { useState, useEffect } from 'react';
import { Star, X } from 'lucide-react';

function formatINR(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

const RATING_OPTIONS = [4, 3, 2, 1];
const DISCOUNT_OPTIONS = [10, 15, 25, 50];

/**
 * Shared filter panel body used in both the desktop sidebar and mobile drawer.
 */
function FilterContent({
  categories,
  brands,
  selectedCategory,
  selectedBrands,
  maxPriceLimit,
  selectedMaxPrice,
  selectedRating,
  inStockOnly,
  selectedDiscount,
  dealsOnly,
  counts,
  onCategoryChange,
  onBrandToggle,
  onMaxPriceChange,
  onRatingChange,
  onInStockChange,
  onDiscountChange,
  onDealsChange,
  onClearAll,
  hasActiveFilters,
}) {
  const [showAllBrands, setShowAllBrands] = useState(false);
  const visibleBrands = showAllBrands ? brands : brands.slice(0, 5);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 dark:border-slate-800 pb-3">
        <h2 className="text-sm font-bold text-gray-900 dark:text-white">Filters</h2>
        <button
          type="button"
          onClick={onClearAll}
          disabled={!hasActiveFilters}
          className={`text-xs font-medium transition ${
            hasActiveFilters
              ? 'text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 cursor-pointer'
              : 'text-gray-400 dark:text-slate-600 cursor-not-allowed'
          }`}
        >
          Clear All
        </button>
      </div>

      {/* Category */}
      <div>
        <h3 className="text-xs font-semibold text-gray-900 dark:text-slate-100 uppercase tracking-wider mb-2.5">
          Category
        </h3>
        <div className="space-y-1.5">
          {categories.map((cat) => {
            const active = selectedCategory === cat.slug;
            const count = counts.categories[cat.slug] ?? 0;
            return (
              <label
                key={cat.slug}
                className="flex items-center justify-between gap-2 py-1 cursor-pointer group text-xs"
              >
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => onCategoryChange(active ? '' : cat.slug)}
                    className="w-3.5 h-3.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span
                    className={`transition ${
                      active
                        ? 'font-semibold text-indigo-600 dark:text-indigo-400'
                        : 'text-gray-700 dark:text-slate-300 group-hover:text-indigo-600'
                    }`}
                  >
                    {cat.name}
                  </span>
                </span>
                <span className="text-[11px] text-gray-400">({count})</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Brand */}
      {brands.length > 0 && (
        <div className="border-t border-gray-100 dark:border-slate-800 pt-4">
          <h3 className="text-xs font-semibold text-gray-900 dark:text-slate-100 uppercase tracking-wider mb-2.5">
            Brand
          </h3>
          <div className="space-y-1.5">
            {visibleBrands.map((brand) => {
              const checked = selectedBrands.includes(brand);
              const count = counts.brands[brand] ?? 0;
              return (
                <label
                  key={brand}
                  className="flex items-center justify-between gap-2 py-1 cursor-pointer group text-xs"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onBrandToggle(brand)}
                      className="w-3.5 h-3.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span
                      className={`transition ${
                        checked
                          ? 'font-semibold text-indigo-600 dark:text-indigo-400'
                          : 'text-gray-700 dark:text-slate-300 group-hover:text-indigo-600'
                      }`}
                    >
                      {brand}
                    </span>
                  </span>
                  <span className="text-[11px] text-gray-400">({count})</span>
                </label>
              );
            })}
          </div>
          {brands.length > 5 && (
            <button
              type="button"
              onClick={() => setShowAllBrands((prev) => !prev)}
              className="mt-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              {showAllBrands ? 'Show Less' : 'View More'}
            </button>
          )}
        </div>
      )}

      {/* Price Range */}
      <div className="border-t border-gray-100 dark:border-slate-800 pt-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold text-gray-900 dark:text-slate-100 uppercase tracking-wider">
            Price Range
          </h3>
          <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
            Up to {formatINR(selectedMaxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={maxPriceLimit}
          step={1000}
          value={selectedMaxPrice}
          onChange={(e) => onMaxPriceChange(Number(e.target.value))}
          aria-label="Maximum price filter"
          className="w-full accent-indigo-600 cursor-pointer"
        />
        <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-slate-400 mt-1">
          <span>₹0</span>
          <span>{formatINR(maxPriceLimit)}</span>
        </div>
      </div>

      {/* Customer Rating */}
      <div className="border-t border-gray-100 dark:border-slate-800 pt-4">
        <h3 className="text-xs font-semibold text-gray-900 dark:text-slate-100 uppercase tracking-wider mb-2.5">
          Rating
        </h3>
        <div className="space-y-1.5">
          {RATING_OPTIONS.map((rating) => {
            const active = selectedRating === rating;
            const count = counts.ratings[rating] ?? 0;
            return (
              <label
                key={rating}
                className="flex items-center justify-between gap-2 py-1 cursor-pointer group text-xs"
              >
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => onRatingChange(active ? null : rating)}
                    className="w-3.5 h-3.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="flex items-center gap-0.5" aria-hidden="true">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={11}
                        className={
                          i < rating
                            ? 'text-yellow-400 fill-yellow-400'
                            : 'text-gray-200 dark:text-slate-700 fill-gray-200 dark:fill-slate-700'
                        }
                      />
                    ))}
                  </span>
                  <span
                    className={`${
                      active
                        ? 'font-semibold text-indigo-600 dark:text-indigo-400'
                        : 'text-gray-700 dark:text-slate-300'
                    }`}
                  >
                    {rating} &amp; above
                  </span>
                </span>
                <span className="text-[11px] text-gray-400">({count})</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Availability */}
      <div className="border-t border-gray-100 dark:border-slate-800 pt-4">
        <h3 className="text-xs font-semibold text-gray-900 dark:text-slate-100 uppercase tracking-wider mb-2.5">
          Availability
        </h3>
        <div className="space-y-1.5">
          <label className="flex items-center justify-between gap-2 py-1 cursor-pointer text-xs">
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => onInStockChange(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-gray-700 dark:text-slate-300">In Stock</span>
            </span>
            <span className="text-[11px] text-gray-400">({counts.inStock})</span>
          </label>
          <label className="flex items-center justify-between gap-2 py-1 cursor-pointer text-xs">
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={dealsOnly}
                onChange={(e) => onDealsChange(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-gray-700 dark:text-slate-300">Today&apos;s Deals</span>
            </span>
            <span className="text-[11px] text-gray-400">({counts.deals})</span>
          </label>
        </div>
      </div>

      {/* Discount */}
      <div className="border-t border-gray-100 dark:border-slate-800 pt-4">
        <h3 className="text-xs font-semibold text-gray-900 dark:text-slate-100 uppercase tracking-wider mb-2.5">
          Discount
        </h3>
        <div className="space-y-1.5">
          {DISCOUNT_OPTIONS.map((pct) => {
            const active = selectedDiscount === pct;
            const count = counts.discounts[pct] ?? 0;
            return (
              <label
                key={pct}
                className="flex items-center justify-between gap-2 py-1 cursor-pointer text-xs"
              >
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => onDiscountChange(active ? null : pct)}
                    className="w-3.5 h-3.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span
                    className={`${
                      active
                        ? 'font-semibold text-indigo-600 dark:text-indigo-400'
                        : 'text-gray-700 dark:text-slate-300'
                    }`}
                  >
                    {pct}% or more
                  </span>
                </span>
                <span className="text-[11px] text-gray-400">({count})</span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * ProductFilters – renders desktop sidebar and mobile filter drawer.
 */
export default function ProductFilters({
  mobileOpen,
  onMobileClose,
  ...filterProps
}) {
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape' && mobileOpen) {
        onMobileClose();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onMobileClose]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      {/* Desktop / Tablet Sidebar */}
      <aside
        aria-label="Product filters"
        className="hidden lg:block w-60 shrink-0 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-4 self-start sticky top-24"
      >
        <FilterContent {...filterProps} />
      </aside>

      {/* Mobile / Tablet Filter Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Product filters"
          id="mobile-filters-drawer"
        >
          <div
            className="absolute inset-0 bg-black/40"
            onClick={onMobileClose}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full flex flex-col shadow-xl overflow-y-auto p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                Filter Products
              </span>
              <button
                type="button"
                onClick={onMobileClose}
                aria-label="Close filters"
                className="w-8 h-8 flex items-center justify-center rounded hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-600 dark:text-slate-300 transition"
              >
                <X size={18} />
              </button>
            </div>
            <FilterContent {...filterProps} />
          </div>
        </div>
      )}
    </>
  );
}
