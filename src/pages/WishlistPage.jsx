import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Heart, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getProductById } from '../services/mockDataService';
import ProductCard from '../components/product/ProductCard';
import Footer from '../components/layout/Footer';

export default function WishlistPage() {
  const { wishlist } = useStore();

  // Resolve persisted wishlist IDs against mock catalog (deduplicated & safe)
  const wishlistProducts = useMemo(() => {
    const seen = new Set();
    const items = [];
    for (const id of wishlist) {
      if (seen.has(id)) continue;
      seen.add(id);
      const product = getProductById(id);
      if (product) items.push(product);
    }
    return items;
  }, [wishlist]);

  return (
    <main id="main-content" className="bg-gray-50 dark:bg-slate-950 flex-1 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400">
          <Link to="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
            Home
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span className="font-medium text-gray-900 dark:text-slate-100">My Wishlist</span>
        </nav>

        {/* Heading */}
        <div className="flex items-baseline gap-2 flex-wrap">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
            My Wishlist
          </h1>
          <span className="text-xs sm:text-sm text-gray-500 dark:text-slate-400">
            ({wishlistProducts.length} {wishlistProducts.length === 1 ? 'item' : 'items'})
          </span>
        </div>

        {wishlistProducts.length === 0 ? (
          /* Empty Wishlist State */
          <section
            aria-label="Empty wishlist"
            className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-10 sm:p-14 text-center flex flex-col items-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-slate-800 flex items-center justify-center mb-4">
              <Heart size={28} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1.5">
              Your wishlist is empty
            </h2>
            <p className="text-sm text-gray-500 dark:text-slate-400 max-w-sm mb-6">
              Save items you love to your wishlist so you can easily find and add them to your cart later.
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
          /* Wishlist Grid */
          <section aria-label="Wishlist items">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {wishlistProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        <Footer />
      </div>
    </main>
  );
}
