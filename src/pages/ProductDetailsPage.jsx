import React, { useState, useMemo, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, ArrowLeft, PackageX } from 'lucide-react';
import ProductImageGallery from '../components/product/ProductImageGallery';
import ProductInformation from '../components/product/ProductInformation';
import ProductCard from '../components/product/ProductCard';
import Footer from '../components/layout/Footer';
import { useStore } from '../context/StoreContext';
import { getProducts } from '../services/mockDataService';

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const { products, categories, getProductBySlug, recordRecentlyViewed } = useStore();
  const rawProduct = getProductBySlug(slug);
  const product = rawProduct && rawProduct.isAvailable !== false ? rawProduct : null;
  const [activeTab, setActiveTab] = useState('description');
  const [colorImage, setColorImage] = useState(null);

  useEffect(() => {
    setColorImage(null);
    if (product?.id) {
      recordRecentlyViewed(product.id);
    }
  }, [product?.id, recordRecentlyViewed]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const available = products.filter((p) => p.isAvailable !== false);
    const sameCategory = getProducts({
      category: product.category,
      sourceProducts: available,
    }).filter((p) => p.id !== product.id);
    return sameCategory.slice(0, 4);
  }, [product, products]);

  const getCategoryBySlug = (catSlug) =>
    categories.find((c) => c.slug === catSlug) || null;

  if (!product) {
    return (
      <main id="main-content" className="bg-gray-50 dark:bg-slate-950 flex-1 flex flex-col">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 flex-1 flex flex-col items-center justify-center text-center">
          <PackageX size={48} className="text-gray-300 dark:text-slate-600 mb-4" />
          <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Product Not Found
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 max-w-md mb-6">
            We couldn&apos;t find the product you&apos;re looking for. It may have been moved or removed.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition"
          >
            <ArrowLeft size={15} />
            Back to Products
          </Link>
        </div>
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pb-4">
          <Footer />
        </div>
      </main>
    );
  }

  const mainCat = getCategoryBySlug(product.category);
  const subCat = product.subcategory ? getCategoryBySlug(product.subcategory) : null;
  const specs = product.specifications ? Object.entries(product.specifications) : [];

  return (
    <main id="main-content" className="bg-gray-50 dark:bg-slate-950 flex-1 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-8">
        {/* ── Breadcrumb ─────────────────────────────────────────────────── */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400 flex-wrap"
        >
          <Link to="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
            Home
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          {mainCat && (
            <>
              <Link
                to={`/products?category=${mainCat.slug}`}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
              >
                {mainCat.name}
              </Link>
              <ChevronRight size={13} aria-hidden="true" />
            </>
          )}
          {subCat && (
            <>
              <Link
                to={`/products?category=${subCat.slug}`}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
              >
                {subCat.name}
              </Link>
              <ChevronRight size={13} aria-hidden="true" />
            </>
          )}
          <span className="font-medium text-gray-900 dark:text-slate-100 truncate">
            {product.name}
          </span>
        </nav>

        {/* ── Upper 2-Column Gallery + Product Info ──────────────────────── */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <ProductImageGallery
              images={product.images?.length ? product.images : [product.thumbnail]}
              productName={product.name}
              discountPercent={product.discountPercent}
              overrideImage={colorImage}
            />
          </div>
          <div className="lg:col-span-7">
            <ProductInformation product={product} onColorImageChange={setColorImage} />
          </div>
        </section>

        {/* ── Lower Details Tabs (Description & Specifications) ──────────── */}
        <section
          aria-label="Product details"
          className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden"
        >
          <div
            role="tablist"
            aria-label="Product information sections"
            className="flex items-center gap-6 border-b border-gray-200 dark:border-slate-800 px-5 sm:px-6"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'description'}
              onClick={() => setActiveTab('description')}
              className={`py-3.5 text-sm font-semibold border-b-2 transition ${
                activeTab === 'description'
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200'
              }`}
            >
              Description
            </button>
            {specs.length > 0 && (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'specifications'}
                onClick={() => setActiveTab('specifications')}
                className={`py-3.5 text-sm font-semibold border-b-2 transition ${
                  activeTab === 'specifications'
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200'
                }`}
              >
                Specifications
              </button>
            )}
          </div>

          <div className="p-5 sm:p-6">
            {activeTab === 'description' && (
              <p className="text-sm text-gray-700 dark:text-slate-300 leading-relaxed">
                {product.description}
              </p>
            )}
            {activeTab === 'specifications' && specs.length > 0 && (
              <dl className="divide-y divide-gray-100 dark:divide-slate-800 text-sm">
                {specs.map(([key, val]) => (
                  <div key={key} className="py-2.5 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
                    <dt className="font-medium text-gray-500 dark:text-slate-400">{key}</dt>
                    <dd className="sm:col-span-2 text-gray-900 dark:text-slate-100">{val}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>

        {/* ── Related Products ───────────────────────────────────────────── */}
        {relatedProducts.length > 0 && (
          <section aria-labelledby="section-related">
            <h2
              id="section-related"
              className="text-base font-bold text-gray-900 dark:text-white mb-4"
            >
              Related Products
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </section>
        )}

        <Footer />
      </div>
    </main>
  );
}
