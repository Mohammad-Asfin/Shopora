import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Check, Zap, Truck } from 'lucide-react';
import ProductQuantitySelector from './ProductQuantitySelector';
import { useStore } from '../../context/StoreContext';
import { FREE_DELIVERY_THRESHOLD, STANDARD_DELIVERY_FEE, EXPRESS_DELIVERY_FEE } from '../../utils/pricing';

function formatINR(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

function StarRating({ rating, count }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: full }).map((_, i) => (
          <Star key={`f${i}`} size={14} className="text-yellow-400 fill-yellow-400" />
        ))}
        {half && (
          <span className="relative inline-flex">
            <Star size={14} className="text-gray-200 dark:text-slate-700 fill-gray-200 dark:fill-slate-700" />
            <span className="absolute inset-0 overflow-hidden w-1/2">
              <Star size={14} className="text-yellow-400 fill-yellow-400" />
            </span>
          </span>
        )}
        {Array.from({ length: empty }).map((_, i) => (
          <Star key={`e${i}`} size={14} className="text-gray-200 dark:text-slate-700 fill-gray-200 dark:fill-slate-700" />
        ))}
      </div>
      <span className="text-xs font-medium text-gray-600 dark:text-slate-400">
        {rating.toFixed(1)} ({Number(count).toLocaleString('en-IN')} reviews)
      </span>
    </div>
  );
}

/**
 * ProductInformation – right-hand panel for Screen 3.
 */
export default function ProductInformation({ product, onColorImageChange }) {
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isInWishlist, setBuyNowItem } = useStore();
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0]?.name || '');
  const [selectedStorage, setSelectedStorage] = useState(product.storageOptions?.[0] || '');
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Reset local selections when product changes
  useEffect(() => {
    setQuantity(product.stock > 0 ? 1 : 0);
    setSelectedColor(product.colors?.[0]?.name || '');
    setSelectedStorage(product.storageOptions?.[0] || '');
    setAddedFeedback(false);
  }, [product]);

  const inWishlist = isInWishlist(product.id);
  const inStock = product.stock > 0;
  const specEntries = product.specifications
    ? Object.entries(product.specifications).slice(0, 4)
    : [];

  function handleAddToCart() {
    if (!inStock || quantity < 1) return;
    addToCart(product.id, quantity, product.stock, {
      selectedColor,
      selectedStorage,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  }

  function handleBuyNow() {
    if (!inStock || quantity < 1) return;
    setBuyNowItem({
      productId: product.id,
      quantity,
      selectedColor,
      selectedStorage,
    });
    navigate('/checkout?mode=buy-now');
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
      {/* Brand */}
      {product.brand && (
        <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          {product.brand}
        </div>
      )}

      {/* Title */}
      <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white leading-snug">
        {product.name}
      </h1>

      {/* Rating */}
      <StarRating rating={product.rating} count={product.reviewCount} />

      {/* Price Row */}
      <div className="flex items-baseline gap-3 flex-wrap pt-1">
        <span className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
          {formatINR(product.price)}
        </span>
        {product.originalPrice > product.price && (
          <span className="text-sm text-gray-400 line-through">
            {formatINR(product.originalPrice)}
          </span>
        )}
        {product.discountPercent > 0 && (
          <span className="text-xs font-bold bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 px-2 py-0.5 rounded">
            {product.discountPercent}% OFF
          </span>
        )}
      </div>

      {/* Stock Status */}
      <div className="flex items-center gap-2 text-xs font-semibold">
        <span
          className={`w-2 h-2 rounded-full ${inStock ? 'bg-green-500' : 'bg-red-500'}`}
          aria-hidden="true"
        />
        <span className={inStock ? 'text-green-600 dark:text-green-400' : 'text-red-500'}>
          {inStock ? `In Stock (${product.stock} available)` : 'Out of Stock'}
        </span>
      </div>

      {/* Short Description */}
      {product.description && (
        <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-300 leading-relaxed border-t border-gray-100 dark:border-slate-800 pt-3">
          {product.description}
        </p>
      )}

      {/* Key Highlights (from actual specifications) */}
      {specEntries.length > 0 && (
        <ul className="space-y-1.5 text-xs text-gray-600 dark:text-slate-300">
          {specEntries.map(([key, val]) => (
            <li key={key} className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" aria-hidden="true" />
              <span>
                <span className="font-medium text-gray-800 dark:text-slate-200">{key}:</span> {val}
              </span>
            </li>
          ))}
        </ul>
      )}

      {/* Color Options */}
      {product.colors?.length > 0 && (
        <div className="pt-1">
          <div className="text-xs font-medium text-gray-700 dark:text-slate-300 mb-2">
            Color: <span className="font-semibold text-gray-900 dark:text-white">{selectedColor}</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {product.colors.map((c) => {
              const active = selectedColor === c.name;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => {
                    setSelectedColor(c.name);
                    if (onColorImageChange) onColorImageChange(c.image || null);
                  }}
                  aria-label={`Select color ${c.name}`}
                  aria-pressed={active}
                  title={c.name}
                  className={`w-7 h-7 rounded-full border-2 transition ${
                    active
                      ? 'border-indigo-600 ring-2 ring-indigo-500/30 scale-105'
                      : 'border-gray-300 dark:border-slate-600 hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Storage / Size Options */}
      {product.storageOptions?.length > 0 && (
        <div className="pt-1">
          <div className="text-xs font-medium text-gray-700 dark:text-slate-300 mb-2">
            Option: <span className="font-semibold text-gray-900 dark:text-white">{selectedStorage}</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {product.storageOptions.map((opt) => {
              const active = selectedStorage === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSelectedStorage(opt)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                    active
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                      : 'border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:border-indigo-300'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity + Action Buttons */}
      <div className="pt-2 flex flex-wrap items-center gap-2.5 sm:gap-3">
        <ProductQuantitySelector
          quantity={quantity}
          stock={product.stock}
          onChange={setQuantity}
        />

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!inStock}
          aria-label={`Add ${product.name} to cart`}
          className={`flex-1 min-w-[130px] h-10 px-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
            addedFeedback
              ? 'bg-green-500 text-white'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
          }`}
        >
          {addedFeedback ? <Check size={16} /> : <ShoppingCart size={16} />}
          {addedFeedback ? 'Added!' : 'Add to Cart'}
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          disabled={!inStock}
          aria-label={`Buy ${product.name} now`}
          className="flex-1 min-w-[120px] h-10 px-4 rounded-lg text-sm font-semibold border-2 border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-500 bg-white dark:bg-slate-900 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 flex items-center justify-center gap-1.5 transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Zap size={15} />
          Buy Now
        </button>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={inWishlist ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={inWishlist}
          className={`w-10 h-10 rounded-lg border flex items-center justify-center transition ${
            inWishlist
              ? 'border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-red-500'
              : 'border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-500 dark:text-slate-300 hover:border-indigo-300 hover:text-red-500'
          }`}
        >
          <Heart size={18} className={inWishlist ? 'fill-red-500 text-red-500' : ''} />
        </button>
      </div>

      {/* Delivery Pricing Info (synced with pricing.js) */}
      <div className="p-3 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 flex items-start gap-2.5 text-xs text-gray-700 dark:text-slate-300">
        <Truck size={15} className="text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <strong>Free standard delivery</strong> on orders of {formatINR(FREE_DELIVERY_THRESHOLD)} or more (otherwise {formatINR(STANDARD_DELIVERY_FEE)}). Express delivery available for {formatINR(EXPRESS_DELIVERY_FEE)} at checkout.
        </p>
      </div>

      {/* Screen 3 Trust Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-gray-100 dark:border-slate-800">
        {[
          { icon: '/images/home/trust-delivery.svg', label: 'Free Delivery' },
          { icon: '/images/home/trust-return.svg', label: '7-Day Return' },
          { icon: '/images/home/trust-quality.svg', label: 'Genuine Brand' },
          { icon: '/images/home/trust-security.svg', label: 'Secure Payment' },
        ].map(({ icon, label }) => (
          <div
            key={label}
            className="flex flex-col items-center text-center gap-1 p-2 rounded-lg bg-gray-50 dark:bg-slate-800/60"
          >
            <img src={icon} alt="" aria-hidden="true" className="w-6 h-6" />
            <span className="text-[10px] font-medium text-gray-600 dark:text-slate-300">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
