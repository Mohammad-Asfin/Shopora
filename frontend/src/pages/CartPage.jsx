import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowRight, ChevronRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getProductById } from '../services/mockDataService';
import CartItemRow from '../components/cart/CartItemRow';
import CartSummary from '../components/cart/CartSummary';
import Footer from '../components/layout/Footer';

export default function CartPage() {
  const { cart, cartCount, updateCartQuantity, removeFromCart, clearCart } = useStore();

  // Resolve cart items against mock catalog (skipping any missing product records safely)
  const resolvedItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = getProductById(item.productId);
        if (!product) return null;
        const safeQty = Math.max(1, Math.min(product.stock || 1, Number(item.quantity) || 1));
        return { product, quantity: safeQty };
      })
      .filter(Boolean);
  }, [cart]);

  const subtotal = useMemo(
    () => resolvedItems.reduce((sum, { product, quantity }) => sum + Math.round(product.price * quantity), 0),
    [resolvedItems]
  );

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

        {resolvedItems.length === 0 ? (
          /* Empty Cart State */
          <section
            aria-label="Empty cart"
            className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-10 sm:p-14 text-center flex flex-col items-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-slate-800 flex items-center justify-center mb-4">
              <ShoppingBag size={30} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-1.5">
              Your cart is empty
            </h1>
            <p className="text-sm text-gray-500 dark:text-slate-400 max-w-sm mb-6">
              Looks like you haven&apos;t added anything to your cart yet. Explore our products to find great deals.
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
                  onClick={clearCart}
                  className="text-xs font-medium text-red-500 hover:text-red-600 transition"
                >
                  Clear Cart
                </button>
              </div>

              <div className="space-y-3">
                {resolvedItems.map(({ product, quantity }) => (
                  <CartItemRow
                    key={product.id}
                    product={product}
                    quantity={quantity}
                    onQuantityChange={(nextVal) => {
                      const computed = typeof nextVal === 'function' ? nextVal(quantity) : nextVal;
                      updateCartQuantity(product.id, computed, product.stock);
                    }}
                    onRemove={() => removeFromCart(product.id)}
                  />
                ))}
              </div>
            </section>

            {/* Right: Summary */}
            <div className="lg:col-span-4">
              <CartSummary itemCount={cartCount} subtotal={subtotal} />
            </div>
          </div>
        )}

        <Footer />
      </div>
    </main>
  );
}
