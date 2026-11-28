import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import ProductQuantitySelector from '../product/ProductQuantitySelector';

function formatINR(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

/**
 * CartItemRow – Screen 4 cart line item with thumbnail, price, stepper, and remove.
 */
export default function CartItemRow({
  product,
  quantity,
  onQuantityChange,
  onRemove,
}) {
  if (!product) return null;

  const itemSubtotal = Math.round(product.price * quantity);

  return (
    <article className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl">
      {/* Left: thumbnail + info */}
      <div className="flex items-start gap-3.5 flex-1 min-w-0">
        <Link
          to={`/products/${product.slug}`}
          className="w-20 h-20 shrink-0 rounded-lg bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700 p-2 flex items-center justify-center overflow-hidden"
        >
          <img
            src={product.thumbnail}
            alt={`${product.name} thumbnail`}
            className="w-full h-full object-contain"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/images/brand/shopora-mark.svg';
            }}
          />
        </Link>

        <div className="min-w-0 flex-1 space-y-1">
          <Link
            to={`/products/${product.slug}`}
            className="text-sm font-semibold text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition line-clamp-2"
          >
            {product.name}
          </Link>

          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-sm font-bold text-gray-900 dark:text-white">
              {formatINR(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-gray-400 line-through">
                {formatINR(product.originalPrice)}
              </span>
            )}
            {product.discountPercent > 0 && (
              <span className="text-[10px] font-bold text-red-500">
                {product.discountPercent}% OFF
              </span>
            )}
          </div>

          <div className="text-[11px] text-gray-500 dark:text-slate-400">
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </div>
        </div>
      </div>

      {/* Right: quantity stepper + subtotal + remove */}
      <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-slate-800">
        <ProductQuantitySelector
          quantity={quantity}
          stock={product.stock}
          onChange={onQuantityChange}
        />

        <div className="text-right min-w-[82px]">
          <div className="text-[10px] text-gray-400">Subtotal</div>
          <div className="text-sm font-bold text-gray-900 dark:text-white">
            {formatINR(itemSubtotal)}
          </div>
        </div>

        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${product.name} from cart`}
          className="w-9 h-9 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  );
}
