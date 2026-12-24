import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Flame,
} from 'lucide-react';
import ProductCard from '../components/product/ProductCard';
import Footer from '../components/layout/Footer';
import { useStore } from '../context/StoreContext';

// ─── Helpers ──────────────────────────────────────────────────────────────────

// ─── Trust bar items ──────────────────────────────────────────────────────────
const TRUST_ITEMS = [
  {
    icon: '/images/home/trust-delivery.svg',
    title: 'Free Delivery',
    subtitle: 'On orders over ₹499',
  },
  {
    icon: '/images/home/trust-return.svg',
    title: '7-Day Return',
    subtitle: 'Easy returns',
  },
  {
    icon: '/images/home/trust-security.svg',
    title: 'Secure Payment',
    subtitle: '100% safe & secure',
  },
  {
    icon: '/images/home/trust-quality.svg',
    title: 'Genuine Products',
    subtitle: 'Quality you can trust',
  },
];

// ─── Hero slides ──────────────────────────────────────────────────────────────
const HERO_SLIDES = [
  {
    headline: 'Shop Smart.\nLive Better.',
    sub: 'Top brands. Great prices. Everything you need, all in one place.',
    cta: 'Shop Now',
    href: '/products',
  },
  {
    headline: "Today's Best Deals",
    sub: 'Limited-time offers on top electronics and fashion.',
    cta: 'View Deals',
    href: '/products?deals=true',
  },
];

// ─── Hero Carousel ─────────────────────────────────────────────────────────────
function HeroCarousel() {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = HERO_SLIDES.length;
  const touchStartX = useRef(null);

  const goTo = useCallback((i) => {
    setIdx(((i % total) + total) % total);
  }, [total]);

  const prev = useCallback(() => goTo(idx - 1), [idx, goTo]);
  const next = useCallback(() => goTo(idx + 1), [idx, goTo]);

  // Auto-advance every 6 s unless paused or user prefers reduced motion
  useEffect(() => {
    if (paused) return undefined;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;
    const id = setInterval(next, 6000);
    return () => clearInterval(id);
  }, [next, paused]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    if (diff > 45) prev();
    else if (diff < -45) next();
    touchStartX.current = null;
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  };

  return (
    <section
      aria-label="Featured promotions carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full overflow-hidden rounded-2xl min-h-[230px] sm:min-h-[280px] md:aspect-[1440/420] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
    >
      {/* Background with gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-700 via-indigo-600 to-blue-500">
        {/* Hero image – positioned on the right */}
        <img
          src="/images/home/hero-banner.png"
          alt=""
          aria-hidden="true"
          className="absolute right-0 top-0 h-full w-3/5 object-cover object-center opacity-40 mix-blend-luminosity"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        {/* Extra overlay for text legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-800/80 via-indigo-700/50 to-transparent" />
      </div>

      {/* Slides */}
      {HERO_SLIDES.map((slide, i) => (
        <div
          key={i}
          className={`absolute inset-0 flex flex-col justify-center px-12 sm:px-16 py-6 transition-opacity duration-500 ${
            i === idx ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
          }`}
          aria-hidden={i !== idx}
        >
          <div className="max-w-lg">
            <h1 className="text-white text-xl sm:text-4xl lg:text-5xl font-extrabold leading-tight mb-2 sm:mb-3 whitespace-pre-line drop-shadow-lg">
              {slide.headline}
            </h1>
            <p className="text-white/90 text-xs sm:text-base mb-4 sm:mb-6 drop-shadow leading-snug max-w-md">
              {slide.sub}
            </p>
            <Link
              to={slide.href}
              tabIndex={i === idx ? 0 : -1}
              className="inline-flex items-center gap-2 bg-white text-indigo-700 hover:bg-indigo-50 text-xs sm:text-sm font-semibold px-4 py-2 sm:px-6 sm:py-3 rounded-lg transition active:scale-95 shadow-lg"
            >
              {slide.cta}
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      ))}

      {/* Prev / Next arrows */}
      <button
        onClick={prev}
        aria-label="Previous slide"
        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 hover:bg-white rounded-full flex items-center justify-center shadow transition z-20"
      >
        <ChevronLeft size={18} className="text-gray-700" />
      </button>
      <button
        onClick={next}
        aria-label="Next slide"
        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 hover:bg-white rounded-full flex items-center justify-center shadow transition z-20"
      >
        <ChevronRight size={18} className="text-gray-700" />
      </button>

      {/* Dot indicators */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-20" role="tablist" aria-label="Slides">
        {HERO_SLIDES.map((_, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={i === idx}
            aria-label={`Slide ${i + 1}`}
            onClick={() => goTo(i)}
            className={`h-2 rounded-full transition-all ${
              i === idx ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
            }`}
          />
        ))}
      </div>
    </section>
  );
}

// ─── Section header helper ────────────────────────────────────────────────────
function SectionHeader({ children, viewAllHref, viewAllLabel = 'View All' }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div>{children}</div>
      {viewAllHref && (
        <Link
          to={viewAllHref}
          className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition"
        >
          {viewAllLabel}
          <ArrowRight size={14} />
        </Link>
      )}
    </div>
  );
}

// ─── Home Page ─────────────────────────────────────────────────────────────────
export default function HomePage() {
  const { products, mainCategories, recentlyViewed } = useStore();
  const availableProducts = useMemo(
    () => products.filter((p) => p.isAvailable !== false),
    [products]
  );

  // Filter active, non-expired deals only
  const dealProducts = useMemo(() => {
    const now = Date.now();
    return availableProducts.filter((p) => {
      if (!p.deal) return false;
      if (p.dealEndsAt) {
        const end = new Date(p.dealEndsAt).getTime();
        if (!Number.isNaN(end) && end < now) return false;
      }
      return true;
    });
  }, [availableProducts]);

  // Derive earliest real expiry date if present on active deals
  const activeDealExpiryLabel = useMemo(() => {
    const futureTimes = dealProducts
      .map((p) => (p.dealEndsAt ? new Date(p.dealEndsAt).getTime() : NaN))
      .filter((t) => !Number.isNaN(t) && t > Date.now());
    if (futureTimes.length === 0) return null;
    const earliest = new Date(Math.min(...futureTimes));
    return earliest.toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, [dealProducts]);

  // Featured = products marked featured that are NOT in deals
  const featuredProducts = useMemo(() => {
    const dealIds = new Set(dealProducts.map((p) => p.id));
    return availableProducts.filter((p) => p.featured && !dealIds.has(p.id));
  }, [availableProducts, dealProducts]);

  // Best Sellers = sorted by reviewCount descending (avoiding duplicates with deals/featured where possible)
  const bestSellers = useMemo(() => {
    const usedIds = new Set([
      ...dealProducts.map((p) => p.id),
      ...featuredProducts.map((p) => p.id),
    ]);
    const pool = availableProducts.filter((p) => !usedIds.has(p.id));
    const source = pool.length >= 2 ? pool : availableProducts;
    return [...source]
      .sort((a, b) => Number(b.reviewCount || 0) - Number(a.reviewCount || 0))
      .slice(0, 5);
  }, [availableProducts, dealProducts, featuredProducts]);

  const recentlyViewedProducts = useMemo(
    () =>
      (recentlyViewed || [])
        .map((id) => availableProducts.find((p) => p.id === id))
        .filter(Boolean)
        .slice(0, 5),
    [recentlyViewed, availableProducts]
  );

  const categoryCounts = useMemo(() => {
    const map = {};
    for (const cat of mainCategories) {
      map[cat.slug] = availableProducts.filter((p) => p.category === cat.slug).length;
    }
    return map;
  }, [mainCategories, availableProducts]);

  return (
    <main id="main-content" className="bg-gray-50 dark:bg-slate-950 min-h-screen transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-8">

        {/* ── A. Hero Banner ──────────────────────────────────────────────── */}
        <HeroCarousel />

        {/* ── B. Trust Bar ───────────────────────────────────────────────── */}
        <section aria-label="Shopping benefits" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {TRUST_ITEMS.map(({ icon, title, subtitle }) => (
            <div
              key={title}
              className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl px-3 py-3"
            >
              <img src={icon} alt="" aria-hidden="true" className="w-9 h-9 shrink-0" />
              <div>
                <div className="text-xs font-semibold text-gray-800 dark:text-slate-100 leading-snug">{title}</div>
                <div className="text-[10px] text-gray-500 dark:text-slate-400">{subtitle}</div>
              </div>
            </div>
          ))}
        </section>

        {/* ── C. Shop by Category ────────────────────────────────────────── */}
        <section aria-labelledby="section-categories">
          <SectionHeader viewAllHref="/products" viewAllLabel="View All">
            <h2 id="section-categories" className="text-base font-bold text-gray-900 dark:text-slate-100">
              Shop by Category
            </h2>
          </SectionHeader>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
            {mainCategories.slice(0, 8).map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.slug}`}
                className="flex flex-col items-center gap-1.5 group"
                aria-label={cat.name}
              >
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-indigo-50 dark:bg-slate-800 border border-indigo-100 dark:border-slate-700 flex items-center justify-center group-hover:bg-indigo-100 dark:group-hover:bg-slate-700 group-hover:border-indigo-200 transition overflow-hidden p-2">
                  <img
                    src={cat.image}
                    alt=""
                    aria-hidden="true"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
                <span className="text-[11px] font-medium text-gray-700 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 text-center leading-tight transition">
                  {cat.name}
                </span>
                <span className="text-[10px] text-gray-400 dark:text-slate-500 leading-none">
                  {categoryCounts[cat.slug] || 0} items
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* ── D + E. Today's Deals ───────────────────────────────────────── */}
        <section aria-labelledby="section-deals">
          {/* Deal header bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl px-4 py-3 mb-4">
            <div className="flex items-center gap-2">
              <Flame size={20} className="text-red-500 shrink-0" />
              <div>
                <h2 id="section-deals" className="text-base font-bold text-gray-900 dark:text-slate-100 leading-none">
                  Today's Deals
                </h2>
                <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-0.5">Limited time offers. Don't miss out!</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {activeDealExpiryLabel && (
                <span className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 px-2.5 py-1 rounded-lg border border-red-100 dark:border-red-900/50">
                  Ends {activeDealExpiryLabel}
                </span>
              )}
              <Link
                to="/products?deals=true"
                className="shrink-0 flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition"
              >
                View All Deals
                <ArrowRight size={12} />
              </Link>
            </div>
          </div>

          {/* Deal product grid */}
          {dealProducts.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No deals available right now.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {dealProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          )}
        </section>

        {/* ── F. Featured Products ───────────────────────────────────────── */}
        <section aria-labelledby="section-featured">
          <SectionHeader viewAllHref="/products?featured=true" viewAllLabel="View All Products">
            <h2 id="section-featured" className="text-base font-bold text-gray-900 dark:text-slate-100">
              Featured Products
            </h2>
            <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-0.5">Handpicked selections for you</p>
          </SectionHeader>

          {featuredProducts.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No featured products.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          )}
        </section>

        {/* ── F2. Best Sellers ───────────────────────────────────────────── */}
        {bestSellers.length > 0 && (
          <section aria-labelledby="section-bestsellers">
            <SectionHeader viewAllHref="/products?sort=rating" viewAllLabel="View All">
              <h2 id="section-bestsellers" className="text-base font-bold text-gray-900 dark:text-slate-100">
                Best Sellers
              </h2>
              <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-0.5">Most popular products by reviews</p>
            </SectionHeader>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* ── F3. Recently Viewed ────────────────────────────────────────── */}
        {recentlyViewedProducts.length > 0 && (
          <section aria-labelledby="section-recent">
            <SectionHeader viewAllHref="/products" viewAllLabel="Browse More">
              <h2 id="section-recent" className="text-base font-bold text-gray-900 dark:text-slate-100">
                Recently Viewed
              </h2>
              <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-0.5">Continue where you left off</p>
            </SectionHeader>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {recentlyViewedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* ── G. Footer ──────────────────────────────────────────────────── */}
        <Footer />

      </div>
    </main>
  );
}
