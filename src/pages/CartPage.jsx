import React, { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, RotateCcw, X, AlertTriangle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { calculateOrderTotals } from '../utils/pricing';
import CartItemRow from '../components/cart/CartItemRow';
import CartSummary from '../components/cart/CartSummary';
import Footer from '../components/layout/Footer';

export default function CartPage() {
  const { cart, cartCount, addToCart, updateCartQuantity, removeFromCart, clearCart, getProductById } = useStore();
  const [lastRemoved, setLastRemoved] = useState(null); // { product, quantity }
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  // Close Clear Cart confirmation on Escape
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape' && confirmClearOpen) {
        setConfirmClearOpen(false);
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [confirmClearOpen]);

  // Resolve cart items against live catalog (flagging unavailable / out-of-stock / insufficient stock)
  const resolvedItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = getProductById(item.productId);
        if (!product) return null;
        const requestedQty = Math.max(1, Number(item.quantity) || 1);
        const isUnavailable = product.isAvailable === false || Number(product.stock) <= 0;
        const safeQty = isUnavailable
          ? requestedQty
          : Math.max(1, Math.min(Number(product.stock), requestedQty));
        const isInsufficientStock = !isUnavailable && requestedQty > Number(product.stock);
        const cartKey =
          item.cartKey ||
          `${item.productId}::${item.selectedColor || ''}::${item.selectedStorage || ''}`;
        return {
          cartKey,
          product,
          quantity: safeQty,
          isUnavailable,
          isInsufficientStock,
          selectedColor: item.selectedColor || '',
          selectedStorage: item.selectedStorage || '',
        };
      })
      .filter(Boolean);
  }, [cart, getProductById]);

  const unavailableItems = useMemo(
    () => resolvedItems.filter((it) => it.isUnavailable),
    [resolvedItems]
  );

  const purchasableItems = useMemo(
    () => resolvedItems.filter((it) => !it.isUnavailable),
    [resolvedItems]
  );

  // Single source of truth via pricing.js
  const { subtotal, productSavings } = useMemo(
    () => calculateOrderTotals(purchasableItems, null, 'standard'),
    [purchasableItems]
  );

  function handleRemoveItem(item) {
    removeFromCart(item.cartKey);
    setLastRemoved(item);
  }

  function handleUndoRemove() {
    if (!lastRemoved) return;
    addToCart(lastRemoved.product.id, lastRemoved.quantity, lastRemoved.product.stock, {
      selectedColor: lastRemoved.selectedColor,
      selectedStorage: lastRemoved.selectedStorage,
    });
    setLastRemoved(null);
  }

  function handleConfirmClear() {
    clearCart();
    setLastRemoved(null);
    setConfirmClearOpen(false);
  }

  return (
    <main id="main-content" className="bg-gray-50 dark:bg-slate-950 flex-1 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400">
          <Link to="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
            Home
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span className="font-medium text-gray-900 dark:text-slate-100">My Cart</span>
        </nav>

        {/* Undo removal banner */}
        {lastRemoved && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 rounded-xl px-4 py-2.5 text-xs shadow-sm"
          >
            <span className="text-gray-700 dark:text-slate-200">
              Removed <span className="font-semibold">{lastRemoved.product.name}</span> from your cart.
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleUndoRemove}
                className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <RotateCcw size={12} />
                Undo
              </button>
              <button
                type="button"
                onClick={() => setLastRemoved(null)}
                aria-label="Dismiss undo notice"
                className="text-gray-400 hover:text-gray-600 dark:hover:text-slate-200"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        )}

        {resolvedItems.length === 0 ? (
          /* Empty Cart State */
          <section
            aria-label="Empty cart"
            className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-10 sm:p-14 text-center flex flex-col items-center"
          >
            <div className="w-20 h-20 rounded-2xl bg-indigo-50 dark:bg-slate-800 flex items-center justify-center mb-4 p-3">
              <img
                src="/images/brand/shopora-mark.svg"
                alt="Shopora"
                className="w-full h-full object-contain opacity-90"
              />
            </div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-1.5">
              Your cart is empty
            </h1>
            <p className="text-sm text-gray-500 dark:text-slate-400 max-w-sm mb-6">
              Looks like you haven&apos;t added anything to your cart yet. Browse our catalog to discover top brands and deals.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition active:scale-95"
            >
              Continue Shopping
              <ArrowRight size={15} />
            </Link>
          </section>
        ) : (
          /* Cart Items + Summary */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Item list */}
            <section aria-label="Cart items" className="lg:col-span-8 space-y-3">
              <div className="flex items-center justify-between pb-1">
                <h1 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                  My Cart ({cartCount} {cartCount === 1 ? 'item' : 'items'})
                </h1>
                <button
                  type="button"
                  onClick={() => setConfirmClearOpen(true)}
                  className="text-xs font-medium text-red-500 hover:text-red-600 transition"
                >
                  Clear Cart
                </button>
              </div>

              <div className="space-y-3">
                {unavailableItems.length > 0 && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-200"
                  >
                    <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                    <span>
                      {unavailableItems.length} item{unavailableItems.length === 1 ? ' is' : 's are'} currently out of stock or unavailable and will be excluded from checkout until removed or restocked.
                    </span>
                  </div>
                )}
                {resolvedItems.map((item) => (
                  <CartItemRow
                    key={item.cartKey}
                    product={item.product}
                    quantity={item.quantity}
                    selectedColor={item.selectedColor}
                    selectedStorage={item.selectedStorage}
                    onQuantityChange={(nextVal) => {
                      const computed = typeof nextVal === 'function' ? nextVal(item.quantity) : nextVal;
                      updateCartQuantity(item.cartKey, computed, item.product.stock);
                    }}
                    onRemove={() => handleRemoveItem(item)}
                  />
                ))}
              </div>
            </section>

            {/* Right: Summary */}
            <div className="lg:col-span-4">
              <CartSummary
                itemCount={cartCount}
                subtotal={subtotal}
                productSavings={productSavings}
              />
            </div>
          </div>
        )}

        <Footer />
      </div>

      {/* Clear Cart Confirmation Modal */}
      {confirmClearOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-cart-title"
          id="clear-cart-dialog"
        >
          <div
            className="absolute inset-0 bg-black/45"
            onClick={() => setConfirmClearOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-950/50 text-red-500 flex items-center justify-center shrink-0">
                <AlertTriangle size={20} />
              </div>
              <div>
                <h2 id="clear-cart-title" className="text-base font-bold text-gray-900 dark:text-white">
                  Clear your cart?
                </h2>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                  This will remove all {cartCount} {cartCount === 1 ? 'item' : 'items'} from your shopping cart.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="h-9 px-4 rounded-lg border border-gray-300 dark:border-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClear}
                className="h-9 px-4 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition"
              >
                Clear Cart
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
