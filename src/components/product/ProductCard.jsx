import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Eye, X, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';
import { formatINR } from '../../utils/pricing.js';

function StarRating({ rating, count }) {
  if (typeof rating !== 'number') return null;
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: full }).map((_, i) => (
          <Star key={`f${i}`} size={11} className="text-yellow-400 fill-yellow-400" />
        ))}
        {half && (
          <span className="relative inline-flex">
            <Star size={11} className="text-gray-200 dark:text-slate-700 fill-gray-200 dark:fill-slate-700" />
            <span className="absolute inset-0 overflow-hidden w-1/2">
              <Star size={11} className="text-yellow-400 fill-yellow-400" />
            </span>
          </span>
        )}
        {Array.from({ length: empty }).map((_, i) => (
          <Star key={`e${i}`} size={11} className="text-gray-200 dark:text-slate-700 fill-gray-200 dark:fill-slate-700" />
        ))}
      </div>
      {typeof count === 'number' && (
        <span className="text-[10px] text-gray-500 dark:text-slate-400">
          {rating.toFixed(1)} ({count >= 1000 ? `${(count / 1000).toFixed(1)}k` : count})
        </span>
      )}
    </div>
  );
}

/**
 * ProductCard – reusable compact shopping card with stock-aware Add to Cart,
 * Wishlist toggle, and Quick View preview modal.
 */
export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const [addedToCart, setAddedToCart] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  useEffect(() => {
    if (!quickViewOpen) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') setQuickViewOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [quickViewOpen]);

  if (!product) return null;

  const {
    id,
    slug,
    name,
    brand,
    thumbnail,
    discountPercent,
    price,
    originalPrice,
    rating,
    reviewCount,
    stock,
    adminLowStockAlert,
    isAvailable,
    description,
  } = product;

  const inWishlist = isInWishlist(id);
  const isPurchasable = isAvailable !== false && Number(stock) > 0;
  const isLowStock =
    isPurchasable && Number(stock) <= Number(adminLowStockAlert ?? 5);
  const computedDiscount =
    discountPercent > 0
      ? discountPercent
      : originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  function handleWishlist(e) {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(id);
  }

  function handleQuickView(e) {
    e.preventDefault();
    e.stopPropagation();
    setQuickViewOpen(true);
  }

  function handleAddToCart(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!isPurchasable) return;
    addToCart(id, 1, Number(stock));
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 1500);
  }

  return (
    <>
      <article className="group relative bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-700 hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden">
        {/* Image area */}
        <div className="relative overflow-hidden bg-gray-50 dark:bg-slate-800">
          {/* Discount badge */}
          {computedDiscount > 0 && (
            <span className="absolute top-2 left-2 z-10 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
              {computedDiscount}% OFF
            </span>
          )}

          {/* Action buttons (Wishlist + Quick View) */}
          <div className="absolute top-2 right-2 z-10 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={inWishlist ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
              aria-pressed={inWishlist}
              className="w-7 h-7 flex items-center justify-center rounded-full bg-white dark:bg-slate-900 shadow-sm border border-gray-100 dark:border-slate-700 hover:border-indigo-300 transition focus-visible:outline-2 focus-visible:outline-indigo-500"
            >
              <Heart
                size={13}
                className={
                  inWishlist
                    ? 'fill-red-500 text-red-500'
                    : 'text-gray-400 dark:text-slate-400 hover:text-red-400'
                }
              />
            </button>
            <button
              type="button"
              onClick={handleQuickView}
              aria-label={`Quick view ${name}`}
              className="w-7 h-7 flex items-center justify-center rounded-full bg-white dark:bg-slate-900 shadow-sm border border-gray-100 dark:border-slate-700 hover:border-indigo-300 transition opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 focus-visible:outline-2 focus-visible:outline-indigo-500"
            >
              <Eye size={13} className="text-gray-500 dark:text-slate-300" />
            </button>
          </div>

          <Link
            to={`/products/${slug}`}
            className="block aspect-[4/3] flex items-center justify-center p-3"
            tabIndex={-1}
            aria-hidden="true"
          >
            <img
              src={thumbnail}
              alt={`${name} – product image`}
              className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/images/brand/shopora-mark.svg';
              }}
            />
          </Link>
        </div>

        {/* Info area */}
        <div className="flex flex-col flex-1 p-3 gap-1.5">
          {brand && (
            <span className="text-[10px] font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400 truncate">
              {brand}
            </span>
          )}

          {/* Product name */}
          <Link
            to={`/products/${slug}`}
            className="text-[13px] font-semibold text-gray-800 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition line-clamp-2 leading-snug focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
          >
            {name}
          </Link>

          {/* Star rating */}
          <StarRating rating={rating} count={reviewCount} />

          {/* Stock status */}
          {typeof stock === 'number' && (
            <div className="flex items-center gap-1 text-[10px] font-medium">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  !isPurchasable
                    ? 'bg-red-500'
                    : isLowStock
                    ? 'bg-amber-500'
                    : 'bg-green-500'
                }`}
                aria-hidden="true"
              />
              <span
                className={
                  !isPurchasable
                    ? 'text-red-500 dark:text-red-400'
                    : isLowStock
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-green-600 dark:text-green-400'
                }
              >
                {!isPurchasable
                  ? 'Out of Stock'
                  : isLowStock
                  ? `Only ${stock} left`
                  : 'In Stock'}
              </span>
            </div>
          )}

          {/* Price row */}
          <div className="flex items-baseline gap-1.5 mt-auto pt-0.5">
            <span className="text-base font-bold text-gray-900 dark:text-white">
              {formatINR(price)}
            </span>
            {originalPrice > price && (
              <span className="text-[11px] text-gray-400 line-through">
                {formatINR(originalPrice)}
              </span>
            )}
          </div>

          {/* Add to Cart */}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!isPurchasable}
            aria-label={isPurchasable ? `Add ${name} to cart` : `${name} is out of stock`}
            className={`mt-1 w-full flex items-center justify-center gap-1.5 h-8 rounded-lg text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-500 ${
              !isPurchasable
                ? 'bg-gray-200 dark:bg-slate-800 text-gray-500 dark:text-slate-500 cursor-not-allowed'
                : addedToCart
                ? 'bg-green-500 text-white'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white active:scale-95'
            }`}
          >
            <ShoppingCart size={13} aria-hidden="true" />
            {!isPurchasable ? 'Out of Stock' : addedToCart ? 'Added!' : 'Add to Cart'}
          </button>
        </div>
      </article>

      {/* Quick View Modal */}
      {quickViewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`qv-title-${id}`}
          onClick={() => setQuickViewOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 sm:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gray-50 dark:bg-slate-800 p-6 flex items-center justify-center relative">
              {computedDiscount > 0 && (
                <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded">
                  {computedDiscount}% OFF
                </span>
              )}
              <img
                src={thumbnail}
                alt={name}
                className="w-full max-h-60 object-contain"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/images/brand/shopora-mark.svg';
                }}
              />
            </div>

            <div className="p-6 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  {brand && (
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                      {brand}
                    </span>
                  )}
                  <h3
                    id={`qv-title-${id}`}
                    className="text-base font-bold text-gray-900 dark:text-white leading-snug"
                  >
                    {name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setQuickViewOpen(false)}
                  aria-label="Close quick view"
                  className="p-1 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-slate-200"
                >
                  <X size={18} />
                </button>
              </div>

              <StarRating rating={rating} count={reviewCount} />

              <div className="flex items-baseline gap-2">
                <span className="text-xl font-extrabold text-gray-900 dark:text-white">
                  {formatINR(price)}
                </span>
                {originalPrice > price && (
                  <span className="text-xs text-gray-400 line-through">
                    {formatINR(originalPrice)}
                  </span>
                )}
              </div>

              {description && (
                <p className="text-xs text-gray-600 dark:text-slate-300 leading-relaxed line-clamp-4">
                  {description}
                </p>
              )}

              <div className="mt-auto pt-3 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!isPurchasable}
                  className={`w-full h-9 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                    !isPurchasable
                      ? 'bg-gray-200 dark:bg-slate-800 text-gray-500 cursor-not-allowed'
                      : addedToCart
                      ? 'bg-green-500 text-white'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  <ShoppingCart size={14} aria-hidden="true" />
                  {!isPurchasable ? 'Out of Stock' : addedToCart ? 'Added to Cart!' : 'Add to Cart'}
                </button>
                <Link
                  to={`/products/${slug}`}
                  onClick={() => setQuickViewOpen(false)}
                  className="w-full h-9 rounded-xl border border-gray-300 dark:border-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 transition"
                >
                  View Full Details
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
