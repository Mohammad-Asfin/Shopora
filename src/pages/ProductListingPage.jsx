import React, { useMemo, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, PackageSearch, RotateCcw } from 'lucide-react';
import ProductCard from '../components/product/ProductCard';
import ProductFilters from '../components/product/ProductFilters';
import ProductListingToolbar from '../components/product/ProductListingToolbar';
import ProductPagination from '../components/product/ProductPagination';
import Footer from '../components/layout/Footer';
import { getProducts } from '../services/mockDataService';
import { useStore } from '../context/StoreContext';

const PAGE_SIZE = 6;
const MAX_PRICE_LIMIT = 100000;

export default function ProductListingPage() {
  const { products, categories, mainCategories } = useStore();
  const availableProducts = useMemo(
    () => products.filter((p) => p.isAvailable !== false),
    [products]
  );
  const getCategoryBySlug = useCallback(
    (s) => categories.find((c) => c.slug === s) || null,
    [categories]
  );
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Read URL query state
  const searchQuery = searchParams.get('q') || '';
  const selectedCategory = searchParams.get('category') || '';
  const selectedBrands = useMemo(() => {
    const raw = searchParams.get('brand');
    return raw ? raw.split(',').filter(Boolean) : [];
  }, [searchParams]);
  const selectedMinPrice = useMemo(() => {
    const raw = searchParams.get('minPrice');
    if (!raw) return 0;
    const n = Number(raw);
    return isNaN(n) ? 0 : Math.max(0, Math.min(n, MAX_PRICE_LIMIT));
  }, [searchParams]);

  const selectedMaxPrice = useMemo(() => {
    const raw = searchParams.get('maxPrice');
    if (!raw) return MAX_PRICE_LIMIT;
    const n = Number(raw);
    const clamped = isNaN(n) ? MAX_PRICE_LIMIT : Math.max(0, Math.min(n, MAX_PRICE_LIMIT));
    return Math.max(clamped, selectedMinPrice);
  }, [searchParams, selectedMinPrice]);
  const selectedRating = searchParams.get('rating')
    ? Number(searchParams.get('rating'))
    : null;
  const inStockOnly = searchParams.get('inStock') === 'true';
  const dealsOnly = searchParams.get('deals') === 'true';
  const featuredOnly = searchParams.get('featured') === 'true';
  const selectedDiscount = searchParams.get('discount')
    ? Number(searchParams.get('discount'))
    : null;
  const sortBy = searchParams.get('sort') || 'featured';
  const requestedPage = Math.max(1, Number(searchParams.get('page')) || 1);

  // Helper to update searchParams and reset page to 1 when filters/sort change
  const updateParams = useCallback(
    (updater, resetPage = true) => {
      const next = new URLSearchParams(searchParams);
      updater(next);
      if (resetPage) next.delete('page');
      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  // Derive filter options & counts from live StoreContext catalog
  const filterCategories = useMemo(() => {
    const subcats = categories.filter((c) => c.parentCategory && c.status !== 'inactive');
    const mainCats = mainCategories.filter((mc) =>
      availableProducts.some((p) => p.category === mc.slug)
    );
    const seen = new Set(subcats.map((c) => c.slug));
    const extras = mainCats.filter((c) => !seen.has(c.slug));
    return [...subcats, ...extras];
  }, [categories, mainCategories, availableProducts]);

  const allBrands = useMemo(() => {
    const set = new Set(availableProducts.map((p) => p.brand).filter(Boolean));
    return Array.from(set);
  }, [availableProducts]);

  const counts = useMemo(() => {
    const catCounts = {};
    for (const cat of filterCategories) {
      catCounts[cat.slug] = availableProducts.filter(
        (p) => p.category === cat.slug || p.subcategory === cat.slug
      ).length;
    }

    const brands = {};
    for (const b of allBrands) {
      brands[b] = availableProducts.filter((p) => p.brand === b).length;
    }

    const ratings = {};
    for (const r of [4, 3, 2, 1]) {
      ratings[r] = availableProducts.filter((p) => p.rating >= r).length;
    }

    const discounts = {};
    for (const d of [10, 15, 25, 50]) {
      discounts[d] = availableProducts.filter((p) => p.discountPercent >= d).length;
    }

    return {
      categories: catCounts,
      brands,
      ratings,
      discounts,
      inStock: availableProducts.filter((p) => p.stock > 0).length,
      deals: availableProducts.filter((p) => p.deal).length,
    };
  }, [filterCategories, allBrands, availableProducts]);

  // Filter & sort products
  const filteredProducts = useMemo(() => {
    return getProducts({
      category: selectedCategory || undefined,
      brand: selectedBrands.length > 0 ? selectedBrands : undefined,
      search: searchQuery || undefined,
      minPrice: selectedMinPrice > 0 ? selectedMinPrice : undefined,
      maxPrice: selectedMaxPrice < MAX_PRICE_LIMIT ? selectedMaxPrice : undefined,
      minRating: selectedRating ?? undefined,
      inStockOnly: inStockOnly || undefined,
      dealsOnly: dealsOnly || undefined,
      featuredOnly: featuredOnly || undefined,
      minDiscount: selectedDiscount ?? undefined,
      sortBy,
      sourceProducts: availableProducts,
    });
  }, [
    availableProducts,
    selectedCategory,
    selectedBrands,
    searchQuery,
    selectedMinPrice,
    selectedMaxPrice,
    selectedRating,
    inStockOnly,
    dealsOnly,
    featuredOnly,
    selectedDiscount,
    sortBy,
  ]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, currentPage]);

  // Active filter tracking
  const activeFilterCount =
    (selectedCategory ? 1 : 0) +
    selectedBrands.length +
    (selectedMinPrice > 0 || selectedMaxPrice < MAX_PRICE_LIMIT ? 1 : 0) +
    (selectedRating ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (dealsOnly ? 1 : 0) +
    (featuredOnly ? 1 : 0) +
    (selectedDiscount ? 1 : 0);

  const hasActiveFilters = activeFilterCount > 0 || Boolean(searchQuery);

  // Handlers
  const handleCategoryChange = (slug) =>
    updateParams((p) => {
      if (slug) p.set('category', slug);
      else p.delete('category');
    });

  const handleBrandToggle = (brand) =>
    updateParams((p) => {
      const next = selectedBrands.includes(brand)
        ? selectedBrands.filter((b) => b !== brand)
        : [...selectedBrands, brand];
      if (next.length > 0) p.set('brand', next.join(','));
      else p.delete('brand');
    });

  const handlePriceRangeChange = (minVal, maxVal) =>
    updateParams((p) => {
      if (minVal > 0) p.set('minPrice', String(minVal));
      else p.delete('minPrice');
      if (maxVal < MAX_PRICE_LIMIT) p.set('maxPrice', String(maxVal));
      else p.delete('maxPrice');
    });

  const handleRatingChange = (val) =>
    updateParams((p) => {
      if (val) p.set('rating', String(val));
      else p.delete('rating');
    });

  const handleInStockChange = (checked) =>
    updateParams((p) => {
      if (checked) p.set('inStock', 'true');
      else p.delete('inStock');
    });

  const handleDealsChange = (checked) =>
    updateParams((p) => {
      if (checked) p.set('deals', 'true');
      else p.delete('deals');
    });

  const handleDiscountChange = (val) =>
    updateParams((p) => {
      if (val) p.set('discount', String(val));
      else p.delete('discount');
    });

  const handleSortChange = (val) =>
    updateParams((p) => {
      if (val && val !== 'featured') p.set('sort', val);
      else p.delete('sort');
    });

  const handlePageChange = (page) =>
    updateParams((p) => {
      if (page > 1) p.set('page', String(page));
      else p.delete('page');
    }, false);

  const handleClearAll = () => {
    setSearchParams(new URLSearchParams());
  };

  // Breadcrumb & Heading
  const categoryObj = selectedCategory ? getCategoryBySlug(selectedCategory) : null;
  const parentCatObj = categoryObj?.parentCategory
    ? getCategoryBySlug(categoryObj.parentCategory)
    : null;

  let pageTitle = 'All Products';
  if (searchQuery) {
    pageTitle = `Search results for "${searchQuery}"`;
  } else if (categoryObj) {
    pageTitle = categoryObj.name;
  } else if (dealsOnly) {
    pageTitle = "Today's Deals";
  } else if (featuredOnly) {
    pageTitle = 'Featured Products';
  }

  return (
    <main id="main-content" className="bg-gray-50 dark:bg-slate-950 flex-1 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-6">
        {/* ── A. Breadcrumb ──────────────────────────────────────────────── */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400 flex-wrap">
          <Link to="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
            Home
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          {parentCatObj && (
            <>
              <Link
                to={`/products?category=${parentCatObj.slug}`}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
              >
                {parentCatObj.name}
              </Link>
              <ChevronRight size={13} aria-hidden="true" />
            </>
          )}
          <span className="font-medium text-gray-900 dark:text-slate-100">
            {searchQuery
              ? `Search: "${searchQuery}"`
              : categoryObj
              ? categoryObj.name
              : dealsOnly
              ? "Today's Deals"
              : featuredOnly
              ? 'Featured Products'
              : 'All Products'}
          </span>
        </nav>

        {/* ── Main Content: Sidebar + Product Grid ───────────────────────── */}
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* C. Filter Sidebar & Mobile Drawer */}
          <ProductFilters
            mobileOpen={mobileFiltersOpen}
            onMobileClose={() => setMobileFiltersOpen(false)}
            categories={filterCategories}
            brands={allBrands}
            selectedCategory={selectedCategory}
            selectedBrands={selectedBrands}
            maxPriceLimit={MAX_PRICE_LIMIT}
            selectedMinPrice={selectedMinPrice}
            selectedMaxPrice={selectedMaxPrice}
            selectedRating={selectedRating}
            inStockOnly={inStockOnly}
            selectedDiscount={selectedDiscount}
            dealsOnly={dealsOnly}
            counts={counts}
            onCategoryChange={handleCategoryChange}
            onBrandToggle={handleBrandToggle}
            onPriceRangeChange={handlePriceRangeChange}
            onRatingChange={handleRatingChange}
            onInStockChange={handleInStockChange}
            onDiscountChange={handleDiscountChange}
            onDealsChange={handleDealsChange}
            onClearAll={handleClearAll}
            hasActiveFilters={hasActiveFilters}
          />

          {/* Right column: Toolbar + Grid + Pagination */}
          <div className="flex-1 w-full min-w-0">
            {/* B + D. Heading & Listing Toolbar */}
            <ProductListingToolbar
              title={pageTitle}
              totalCount={filteredProducts.length}
              sortBy={sortBy}
              onSortChange={handleSortChange}
              onOpenMobileFilters={() => setMobileFiltersOpen(true)}
              activeFilterCount={activeFilterCount}
            />

            {/* E. Product Grid or Empty State */}
            {paginatedProducts.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-10 mt-4 text-center flex flex-col items-center">
                <PackageSearch size={40} className="text-gray-300 dark:text-slate-600 mb-3" />
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-1">
                  No products found
                </h2>
                <p className="text-xs text-gray-500 dark:text-slate-400 max-w-sm mb-4">
                  No products match your current search or filter selection. Try adjusting or resetting your filters.
                </p>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
                >
                  <RotateCcw size={13} />
                  Reset Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mt-4">
                  {paginatedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* F. Pagination */}
                <ProductPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </>
            )}
          </div>
        </div>

        {/* ── Footer ─────────────────────────────────────────────────────── */}
        <Footer />
      </div>
    </main>
  );
}
