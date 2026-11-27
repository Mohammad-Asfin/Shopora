import React, { useState, useEffect, useRef } from 'react';
import { Star, X } from 'lucide-react';

function formatINR(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

const RATING_OPTIONS = [4, 3, 2, 1];
const DISCOUNT_OPTIONS = [10, 15, 25, 50];
const PRICE_STEP = 1000;

/**
 * Dual-handle price range slider + Min/Max editable inputs.
 */
function PriceRangeControl({
  maxPriceLimit,
  selectedMinPrice,
  selectedMaxPrice,
  onPriceRangeChange,
}) {
  const [draftMin, setDraftMin] = useState(selectedMinPrice);
  const [draftMax, setDraftMax] = useState(selectedMaxPrice);
  const [minInput, setMinInput] = useState(String(selectedMinPrice));
  const [maxInput, setMaxInput] = useState(String(selectedMaxPrice));
  const debounceRef = useRef(null);

  // Sync from URL/parent changes (e.g. Clear All, Back/Forward)
  useEffect(() => {
    setDraftMin(selectedMinPrice);
    setDraftMax(selectedMaxPrice);
    setMinInput(String(selectedMinPrice));
    setMaxInput(String(selectedMaxPrice));
  }, [selectedMinPrice, selectedMaxPrice]);

  const commitRange = (nextMin, nextMax) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    onPriceRangeChange(nextMin, nextMax);
  };

  const scheduleCommit = (nextMin, nextMax) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onPriceRangeChange(nextMin, nextMax);
    }, 120);
  };

  const handleMinThumb = (e) => {
    const raw = Number(e.target.value);
    const clamped = Math.min(raw, draftMax - PRICE_STEP);
    const safeMin = Math.max(0, clamped);
    setDraftMin(safeMin);
    setMinInput(String(safeMin));
    scheduleCommit(safeMin, draftMax);
  };

  const handleMaxThumb = (e) => {
    const raw = Number(e.target.value);
    const clamped = Math.max(raw, draftMin + PRICE_STEP);
    const safeMax = Math.min(maxPriceLimit, clamped);
    setDraftMax(safeMax);
    setMaxInput(String(safeMax));
    scheduleCommit(draftMin, safeMax);
  };

  const applyManualMin = (valStr) => {
    const parsed = parseInt(valStr.replace(/[^\d]/g, ''), 10);
    const safeMin = isNaN(parsed)
      ? 0
      : Math.max(0, Math.min(parsed, draftMax));
    setDraftMin(safeMin);
    setMinInput(String(safeMin));
    commitRange(safeMin, draftMax);
  };

  const applyManualMax = (valStr) => {
    const parsed = parseInt(valStr.replace(/[^\d]/g, ''), 10);
    const safeMax = isNaN(parsed)
      ? maxPriceLimit
      : Math.min(maxPriceLimit, Math.max(parsed, draftMin));
    setDraftMax(safeMax);
    setMaxInput(String(safeMax));
    commitRange(draftMin, safeMax);
  };

  const minPct = (draftMin / maxPriceLimit) * 100;
  const maxPct = (draftMax / maxPriceLimit) * 100;

  return (
    <div className="border-t border-gray-100 dark:border-slate-800 pt-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-semibold text-gray-900 dark:text-slate-100 uppercase tracking-wider">
          Price Range
        </h3>
        <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
          {formatINR(draftMin)} – {formatINR(draftMax)}
        </span>
      </div>

      {/* Dual-handle slider */}
      <div className="relative h-6 flex items-center select-none">
        {/* Track background */}
        <div className="w-full h-1.5 rounded-full bg-gray-200 dark:bg-slate-700 relative">
          {/* Active selected track */}
          <div
            className="absolute top-0 h-1.5 rounded-full bg-indigo-600"
            style={{ left: `${minPct}%`, width: `${Math.max(0, maxPct - minPct)}%` }}
          />
        </div>

        {/* Min handle */}
        <input
          type="range"
          min={0}
          max={maxPriceLimit}
          step={PRICE_STEP}
          value={draftMin}
          onChange={handleMinThumb}
          onMouseUp={() => commitRange(draftMin, draftMax)}
          onTouchEnd={() => commitRange(draftMin, draftMax)}
          aria-label="Minimum price slider"
          className="dual-range-input absolute inset-0 w-full h-6 m-0"
          style={{ zIndex: draftMin > maxPriceLimit - PRICE_STEP * 2 ? 5 : 3 }}
        />

        {/* Max handle */}
        <input
          type="range"
          min={0}
          max={maxPriceLimit}
          step={PRICE_STEP}
          value={draftMax}
          onChange={handleMaxThumb}
          onMouseUp={() => commitRange(draftMin, draftMax)}
          onTouchEnd={() => commitRange(draftMin, draftMax)}
          aria-label="Maximum price slider"
          className="dual-range-input absolute inset-0 w-full h-6 m-0"
          style={{ zIndex: 4 }}
        />
      </div>

      {/* Min / Max axis labels */}
      <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-slate-400 mb-2.5">
        <span>₹0</span>
        <span>{formatINR(maxPriceLimit)}</span>
      </div>

      {/* Editable Min / Max inputs */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label
            htmlFor="price-min-input"
            className="block text-[10px] font-medium text-gray-500 dark:text-slate-400 mb-1"
          >
            Min ₹
          </label>
          <input
            id="price-min-input"
            type="number"
            min={0}
            max={draftMax}
            step={500}
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
            onBlur={() => applyManualMin(minInput)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') applyManualMin(minInput);
            }}
            aria-label="Minimum price in rupees"
            className="w-full h-8 px-2 text-xs rounded-md border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label
            htmlFor="price-max-input"
            className="block text-[10px] font-medium text-gray-500 dark:text-slate-400 mb-1"
          >
            Max ₹
          </label>
          <input
            id="price-max-input"
            type="number"
            min={draftMin}
            max={maxPriceLimit}
            step={500}
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
            onBlur={() => applyManualMax(maxInput)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') applyManualMax(maxInput);
            }}
            aria-label="Maximum price in rupees"
            className="w-full h-8 px-2 text-xs rounded-md border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Shared filter panel body used in both the desktop sidebar and mobile drawer.
 */
function FilterContent({
  categories,
  brands,
  selectedCategory,
  selectedBrands,
  maxPriceLimit,
  selectedMinPrice,
  selectedMaxPrice,
  selectedRating,
  inStockOnly,
  selectedDiscount,
  dealsOnly,
  counts,
  onCategoryChange,
  onBrandToggle,
  onPriceRangeChange,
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
    <div className="space-y-4">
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
        <h3 className="text-xs font-semibold text-gray-900 dark:text-slate-100 uppercase tracking-wider mb-2">
          Category
        </h3>
        <div className="space-y-1">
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
          <h3 className="text-xs font-semibold text-gray-900 dark:text-slate-100 uppercase tracking-wider mb-2">
            Brand
          </h3>
          <div className="space-y-1">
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
              className="mt-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              {showAllBrands ? 'Show Less' : 'View More'}
            </button>
          )}
        </div>
      )}

      {/* Dual-handle Price Range */}
      <PriceRangeControl
        maxPriceLimit={maxPriceLimit}
        selectedMinPrice={selectedMinPrice}
        selectedMaxPrice={selectedMaxPrice}
        onPriceRangeChange={onPriceRangeChange}
      />

      {/* Customer Rating */}
      <div className="border-t border-gray-100 dark:border-slate-800 pt-4">
        <h3 className="text-xs font-semibold text-gray-900 dark:text-slate-100 uppercase tracking-wider mb-2">
          Rating
        </h3>
        <div className="space-y-1">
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
        <h3 className="text-xs font-semibold text-gray-900 dark:text-slate-100 uppercase tracking-wider mb-2">
          Availability
        </h3>
        <div className="space-y-1">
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
        <h3 className="text-xs font-semibold text-gray-900 dark:text-slate-100 uppercase tracking-wider mb-2">
          Discount
        </h3>
        <div className="space-y-1">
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
      {/* Desktop Sidebar */}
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
