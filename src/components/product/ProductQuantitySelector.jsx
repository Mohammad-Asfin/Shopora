import React from 'react';
import { Minus, Plus } from 'lucide-react';

/**
 * ProductQuantitySelector – stock-bounded quantity stepper.
 */
export default function ProductQuantitySelector({
  quantity,
  stock,
  onChange,
}) {
  const maxStock = Math.max(0, Number(stock) || 0);
  const canDecrement = quantity > 1;
  const canIncrement = quantity < maxStock;

  return (
    <div className="inline-flex items-center rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 h-10">
      <button
        type="button"
        onClick={() => canDecrement && onChange((q) => Math.max(1, q - 1))}
        disabled={!canDecrement}
        aria-label="Decrease quantity"
        className="w-10 h-full flex items-center justify-center text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed rounded-l-lg transition"
      >
        <Minus size={15} />
      </button>

      <span
        aria-live="polite"
        aria-label={`Selected quantity: ${quantity}`}
        className="w-10 text-center text-sm font-semibold text-gray-900 dark:text-white tabular-nums select-none"
      >
        {quantity}
      </span>

      <button
        type="button"
        onClick={() => canIncrement && onChange((q) => Math.min(maxStock, q + 1))}
        disabled={!canIncrement}
        aria-label="Increase quantity"
        className="w-10 h-full flex items-center justify-center text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed rounded-r-lg transition"
      >
        <Plus size={15} />
      </button>
    </div>
  );
}
