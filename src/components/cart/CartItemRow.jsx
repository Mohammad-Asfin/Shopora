import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import ProductQuantitySelector from '../product/ProductQuantitySelector';

function formatINR(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

/**
 * CartItemRow – Screen 4 cart line item with clear visual hierarchy,
 * subtle hover state, stock indicator, stepper, subtotal, and remove action.
 */
export default function CartItemRow({
  product,
  quantity,
  selectedColor = '',
  selectedStorage = '',
  onQuantityChange,
  onRemove,
}) {
  if (!product) return null;

  const optionLabel = product.category === 'fashion' ? 'Size' : 'Storage';
  const itemSubtotal = Math.round(product.price * quantity);
  const hasSavings = product.originalPrice > product.price;
  const itemSavings = hasSavings
    ? Math.round((product.originalPrice - product.price) * quantity)
    : 0;

  return (
    <article className="flex flex-col sm:flex-row sm:items-center gap-3.5 p-4 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-800/80 rounded-xl transition-colors">
      {/* Left: thumbnail + product details */}
      <div className="flex items-start gap-3.5 flex-1 min-w-0">
        <Link
          to={`/products/${product.slug}`}
          className="w-20 h-20 shrink-0 rounded-lg bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700 p-2 flex items-center justify-center overflow-hidden"
        >
          <img
            src={product.thumbnail}
            alt={`${product.name} product image`}
            className="w-full h-full object-contain"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/images/brand/shopora-mark.svg';
            }}
          />
        </Link>

        <div className="min-w-0 flex-1 space-y-1">
          {product.brand && (
            <div className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {product.brand}
            </div>
          )}

          <Link
            to={`/products/${product.slug}`}
            className="text-sm font-semibold text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition line-clamp-2 leading-snug"
          >
            {product.name}
          </Link>

          {(selectedColor || selectedStorage) && (
            <div className="flex items-center gap-2.5 flex-wrap text-xs text-gray-500 dark:text-slate-400">
              {selectedColor && (
                <span>
                  Color: <span className="font-medium text-gray-700 dark:text-slate-200">{selectedColor}</span>
                </span>
              )}
              {selectedStorage && (
                <span>
                  {optionLabel}: <span className="font-medium text-gray-700 dark:text-slate-200">{selectedStorage}</span>
                </span>
              )}
            </div>
          )}

          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-sm font-bold text-gray-900 dark:text-white">
              {formatINR(product.price)}
            </span>
            {hasSavings && (
              <span className="text-xs text-gray-400 line-through">
                {formatINR(product.originalPrice)}
              </span>
            )}
            {product.discountPercent > 0 && (
              <span className="text-[10px] font-bold bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 px-1.5 py-0.5 rounded">
                {product.discountPercent}% OFF
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 text-gray-500 dark:text-slate-400">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  product.stock > 0 ? 'bg-green-500' : 'bg-red-500'
                }`}
                aria-hidden="true"
              />
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
            {itemSavings > 0 && (
              <span className="text-green-600 dark:text-green-400 font-medium">
                • Save {formatINR(itemSavings)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right: quantity stepper + item subtotal + remove */}
      <div className="flex items-center justify-between sm:justify-end gap-4 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-slate-800">
        <ProductQuantitySelector
          quantity={quantity}
          stock={product.stock}
          onChange={onQuantityChange}
        />

        <div className="text-right min-w-[84px]">
          <div className="text-[10px] text-gray-400 uppercase tracking-wide">Subtotal</div>
          <div className="text-sm font-bold text-gray-900 dark:text-white tabular-nums">
            {formatINR(itemSubtotal)}
          </div>
        </div>

        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${product.name} from cart`}
          title={`Remove ${product.name}`}
          className="w-9 h-9 flex items-center justify-center rounded-lg border border-transparent text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 hover:border-red-100 dark:hover:border-red-900/50 transition"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  );
}
