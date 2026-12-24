import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  Home,
  Grid3X3,
  Flame,
  ShoppingCart,
  ClipboardList,
  MapPin,
  UserCircle,
  Moon,
  Sun,
  LogOut,
  LogIn,
  UserPlus,
  LayoutDashboard,
  Clock,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';
import { formatINR } from '../../utils/pricing.js';

// ─── Category nav items ───────────────────────────────────────────────────────
const NAV_CATEGORIES = [
  { label: 'All Categories', href: '/products' },
  { label: "Today's Deals", href: '/products?deals=true' },
  { label: 'New Arrivals', href: '/products?sort=newest' },
  { label: 'Best Sellers', href: '/products?sort=bestsellers' },
  { label: 'Electronics', href: '/products?category=electronics' },
  { label: 'Fashion', href: '/products?category=fashion' },
  { label: 'Home & Living', href: '/products?category=home-living' },
  { label: 'Beauty', href: '/products?category=beauty' },
  { label: 'Sports', href: '/products?category=sports' },
  { label: 'Books', href: '/products?category=books' },
];

// ─── Mobile drawer nav items (Screen 9) ───────────────────────────────────────
const DRAWER_ITEMS = [
  { label: 'Home', href: '/', icon: Home, match: (p, s) => p === '/' },
  { label: 'Categories', href: '/products', icon: Grid3X3, match: (p, s) => p === '/products' && !s.includes('deals=true') },
  { label: "Today's Deals", href: '/products?deals=true', icon: Flame, match: (p, s) => p === '/products' && s.includes('deals=true') },
  { label: 'My Orders', href: '/orders', icon: ClipboardList, match: (p) => p.startsWith('/orders') },
  { label: 'Wishlist', href: '/wishlist', icon: Heart, match: (p) => p === '/wishlist' },
  { label: 'My Cart', href: '/cart', icon: ShoppingCart, match: (p) => p === '/cart' },
  { label: 'Addresses', href: '/account?tab=addresses', icon: MapPin, match: (p, s) => p === '/account' && s.includes('addresses') },
  { label: 'Profile', href: '/account', icon: UserCircle, match: (p, s) => p === '/account' && !s.includes('addresses') },
];

function HeaderSearch({
  id,
  placeholder,
  query,
  setQuery,
  onSubmitSearch,
  products,
  recentSearches,
  onSelectRecent,
  onClearRecent,
  onSelectProduct,
}) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const trimmed = query.trim().toLowerCase();
  const suggestions = React.useMemo(() => {
    if (!trimmed) return [];
    return products
      .filter((p) => {
        if (p.isAvailable === false) return false;
        return (
          p.name.toLowerCase().includes(trimmed) ||
          p.brand.toLowerCase().includes(trimmed) ||
          p.category.toLowerCase().includes(trimmed) ||
          (p.subcategory && p.subcategory.toLowerCase().includes(trimmed))
        );
      })
      .slice(0, 5);
  }, [products, trimmed]);

  const showDropdown = open && (trimmed.length > 0 || recentSearches.length > 0);

  return (
    <div ref={wrapperRef} className="relative w-full">
      <form
        onSubmit={(e) => {
          onSubmitSearch(e);
          setOpen(false);
        }}
        role="search"
        className="relative"
      >
        <label htmlFor={id} className="sr-only">
          {placeholder}
        </label>
        <input
          id={id}
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false);
          }}
          autoComplete="off"
          placeholder={placeholder}
          className="w-full h-9 pl-4 pr-16 text-sm border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOpen(true);
            }}
            aria-label="Clear search"
            className="absolute right-9 top-0 h-9 w-7 flex items-center justify-center text-gray-400 hover:text-gray-700 dark:hover:text-slate-200 transition"
          >
            <X size={14} aria-hidden="true" />
          </button>
        )}
        <button
          type="submit"
          aria-label="Submit search"
          className="absolute right-0 top-0 h-9 w-9 flex items-center justify-center text-gray-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
        >
          <Search size={16} aria-hidden="true" />
        </button>
      </form>

      {showDropdown && (
        <div
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 top-10 z-50 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl shadow-lg overflow-hidden"
        >
          {trimmed.length === 0 ? (
            <div className="p-2">
              <div className="flex items-center justify-between px-2.5 py-1.5 text-[11px] font-semibold text-gray-500 dark:text-slate-400">
                <span>Recent Searches</span>
                <button
                  type="button"
                  onClick={onClearRecent}
                  className="text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Clear
                </button>
              </div>
              {recentSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    onSelectRecent(term);
                    setOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs text-gray-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-lg transition text-left"
                >
                  <Clock size={13} className="text-gray-400 shrink-0" aria-hidden="true" />
                  <span className="truncate">{term}</span>
                </button>
              ))}
            </div>
          ) : suggestions.length > 0 ? (
            <div className="p-1.5">
              {suggestions.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onSelectProduct(p);
                    setOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-2.5 py-2 rounded-lg hover:bg-indigo-50 dark:hover:bg-slate-800 transition text-left"
                >
                  <img
                    src={p.thumbnail}
                    alt=""
                    aria-hidden="true"
                    className="w-9 h-9 rounded-lg object-contain bg-gray-50 dark:bg-slate-800 p-1 shrink-0"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/images/brand/shopora-mark.svg';
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                      {p.name}
                    </p>
                    <p className="text-[11px] text-gray-500 dark:text-slate-400 capitalize truncate">
                      {p.brand} &middot; {p.category}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                    {formatINR(p.price)}
                  </span>
                </button>
              ))}
              <button
                type="button"
                onClick={(e) => {
                  onSubmitSearch(e);
                  setOpen(false);
                }}
                className="w-full mt-1 pt-2 pb-1.5 px-2.5 border-t border-gray-100 dark:border-slate-800 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline text-left"
              >
                View all results for &ldquo;{query.trim()}&rdquo;
              </button>
            </div>
          ) : (
            <div className="px-4 py-5 text-center text-xs text-gray-500 dark:text-slate-400">
              No matching products found for &ldquo;{query.trim()}&rdquo;.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    cartCount,
    wishlistCount,
    darkMode,
    toggleDarkMode,
    currentUser,
    logout,
    mainCategories,
    products,
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
  } = useStore();

  const categoryLinks = React.useMemo(() => {
    const staticHead = NAV_CATEGORIES.slice(0, 4);
    const dynamicCats = (mainCategories || []).map((c) => ({
      label: c.name,
      href: `/products?category=${encodeURIComponent(c.slug)}`,
    }));
    return [...staticHead, ...dynamicCats];
  }, [mainCategories]);

  const [query, setQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef(null);
  const hamburgerRef = useRef(null);

  // Close drawer on route change
  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname, location.search]);

  // Escape key closes drawer
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
        hamburgerRef.current?.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  const handleSearch = useCallback(
    (e) => {
      if (e && e.preventDefault) e.preventDefault();
      const q = query.trim();
      if (q) {
        addRecentSearch(q);
        navigate(`/products?q=${encodeURIComponent(q)}`);
      }
    },
    [query, navigate, addRecentSearch]
  );

  const handleSelectRecent = useCallback(
    (term) => {
      setQuery(term);
      addRecentSearch(term);
      navigate(`/products?q=${encodeURIComponent(term)}`);
    },
    [navigate, addRecentSearch]
  );

  const handleSelectProduct = useCallback(
    (product) => {
      addRecentSearch(product.name);
      navigate(`/products/${product.slug}`);
    },
    [navigate, addRecentSearch]
  );

  const openDrawer = () => setDrawerOpen(true);
  const closeDrawer = () => {
    setDrawerOpen(false);
    hamburgerRef.current?.focus();
  };

  return (
    <>
      {/* ── Top header bar ─────────────────────────────────────────────────── */}
      <header className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 sticky top-0 z-40 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center h-14 gap-3">

            {/* Brand mark + wordmark */}
            <Link
              to="/"
              className="flex items-center gap-2.5 shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-500 rounded-lg py-0.5 pr-1"
              aria-label="Shopora – go to homepage"
            >
              <img
                src="/images/brand/shopora-mark.svg"
                alt=""
                aria-hidden="true"
                className="w-8 h-8 shrink-0"
              />
              <span className="flex flex-col justify-center">
                <span className="text-base sm:text-[17px] font-bold text-gray-900 dark:text-white tracking-tight leading-tight">
                  Shopora
                </span>
                <span className="hidden sm:block text-[10px] text-gray-500 dark:text-slate-400 font-medium tracking-normal leading-tight mt-0.5">
                  Shop Smart. Live Better.
                </span>
              </span>
            </Link>

            {/* Search – desktop */}
            <div className="hidden md:flex flex-1 max-w-2xl mx-auto">
              <HeaderSearch
                id="main-search"
                placeholder="Search for products, brands and more..."
                query={query}
                setQuery={setQuery}
                onSubmitSearch={handleSearch}
                products={products}
                recentSearches={recentSearches}
                onSelectRecent={handleSelectRecent}
                onClearRecent={clearRecentSearches}
                onSelectProduct={handleSelectProduct}
              />
            </div>

            {/* Right controls */}
            <div className="flex items-center gap-1 sm:gap-2 ml-auto md:ml-0 shrink-0">

              {/* Theme toggle – desktop */}
              <button
                type="button"
                onClick={toggleDarkMode}
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                aria-pressed={darkMode}
                title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                className="hidden md:flex flex-col items-center gap-0.5 px-2 py-1 rounded hover:bg-gray-50 dark:hover:bg-slate-800 transition text-gray-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 focus-visible:outline-2 focus-visible:outline-indigo-500"
              >
                {darkMode ? (
                  <Sun size={18} className="text-amber-400" aria-hidden="true" />
                ) : (
                  <Moon size={18} aria-hidden="true" />
                )}
                <span className="text-[10px] font-medium text-gray-500 dark:text-slate-400">
                  {darkMode ? 'Light' : 'Dark'}
                </span>
              </button>

              {/* Wishlist – desktop only */}
              <Link
                to="/wishlist"
                aria-label={`Wishlist (${wishlistCount} items)`}
                className="hidden md:flex flex-col items-center gap-0.5 px-2 py-1 rounded hover:bg-gray-50 dark:hover:bg-slate-800 transition text-gray-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 relative"
              >
                <div className="relative">
                  <Heart size={18} />
                  {wishlistCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 text-[9px] font-bold bg-indigo-600 text-white rounded-full flex items-center justify-center leading-none">
                      {wishlistCount > 9 ? '9+' : wishlistCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-medium text-gray-500 dark:text-slate-400">Wishlist</span>
              </Link>

              {/* Cart */}
              <Link
                to="/cart"
                aria-label={`Cart (${cartCount} items)`}
                className="flex flex-col items-center gap-0.5 px-2 py-1 rounded hover:bg-gray-50 dark:hover:bg-slate-800 transition text-gray-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 relative"
              >
                <div className="relative">
                  <ShoppingBag size={18} />
                  {cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 text-[9px] font-bold bg-red-500 text-white rounded-full flex items-center justify-center leading-none">
                      {cartCount > 9 ? '9+' : cartCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-medium text-gray-500 dark:text-slate-400 hidden sm:block">Cart</span>
              </Link>

              {/* Account – desktop only */}
              <Link
                to={currentUser ? '/account' : '/login'}
                aria-label="My account"
                className="hidden md:flex flex-col items-center gap-0.5 px-2 py-1 rounded hover:bg-gray-50 dark:hover:bg-slate-800 transition text-gray-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                <User size={18} />
                <span className="text-[10px] font-medium text-gray-500 dark:text-slate-400">Account</span>
              </Link>

              {/* Hamburger – mobile only */}
              <button
                ref={hamburgerRef}
                onClick={openDrawer}
                aria-label="Open navigation menu"
                aria-expanded={drawerOpen}
                aria-controls="mobile-drawer"
                className="md:hidden flex items-center justify-center w-9 h-9 rounded hover:bg-gray-100 dark:hover:bg-slate-800 transition text-gray-700 dark:text-slate-200"
              >
                <Menu size={20} />
              </button>
            </div>
          </div>

          {/* Mobile search row */}
          <div className="md:hidden pb-2">
            <HeaderSearch
              id="mobile-search"
              placeholder="Search products..."
              query={query}
              setQuery={setQuery}
              onSubmitSearch={handleSearch}
              products={products}
              recentSearches={recentSearches}
              onSelectRecent={handleSelectRecent}
              onClearRecent={clearRecentSearches}
              onSelectProduct={handleSelectProduct}
            />
          </div>
        </div>

        {/* ── Category nav row (desktop) ─────────────────────────────────── */}
        <nav aria-label="Product categories" className="hidden md:block border-t border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-0 overflow-x-auto scrollbar-hide">
            {categoryLinks.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="shrink-0 px-3 py-2 text-xs font-medium text-gray-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 transition rounded whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      </header>

      {/* ── Mobile drawer overlay ───────────────────────────────────────────── */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          id="mobile-drawer"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={closeDrawer}
            aria-hidden="true"
          />

          {/* Drawer panel */}
          <div
            ref={drawerRef}
            className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full flex flex-col shadow-xl overflow-y-auto"
          >
            {/* Drawer header */}
            <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100 dark:border-slate-800">
              <Link
                to="/"
                onClick={closeDrawer}
                className="flex items-center gap-2.5"
                aria-label="Shopora – go to homepage"
              >
                <img src="/images/brand/shopora-mark.svg" alt="" aria-hidden="true" className="w-8 h-8 shrink-0" />
                <span className="flex flex-col justify-center">
                  <span className="text-[15px] font-bold text-gray-900 dark:text-white leading-tight tracking-tight">Shopora</span>
                  <span className="text-[10px] text-gray-500 dark:text-slate-400 font-medium leading-tight mt-0.5">Shop Smart. Live Better.</span>
                </span>
              </Link>
              <button
                onClick={closeDrawer}
                aria-label="Close navigation menu"
                className="w-9 h-9 flex items-center justify-center rounded hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-600 dark:text-slate-300 transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* Authenticated User Header (when logged in) */}
            {currentUser && (
              <div className="px-4 py-3 bg-indigo-50/70 dark:bg-slate-800/70 border-b border-gray-100 dark:border-slate-800 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {currentUser.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-gray-900 dark:text-white truncate">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] font-medium uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                    {currentUser.role || 'Customer'}
                  </div>
                </div>
              </div>
            )}

            {/* Navigation items (Screen 9) */}
            <nav aria-label="Mobile navigation" className="flex-1 py-2">
              {DRAWER_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = item.match(location.pathname, location.search);
                return (
                  <Link
                    key={item.label}
                    to={item.href}
                    onClick={closeDrawer}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-3 px-5 py-3 text-sm font-medium transition ${
                      active
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-semibold border-l-2 border-indigo-600'
                        : 'text-gray-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50/60 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon
                      size={17}
                      className={active ? 'text-indigo-600 dark:text-indigo-400 shrink-0' : 'text-gray-400 shrink-0'}
                    />
                    <span>{item.label}</span>
                    {item.label === 'Wishlist' && wishlistCount > 0 && (
                      <span className="ml-auto text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 px-1.5 py-0.5 rounded-full">
                        {wishlistCount}
                      </span>
                    )}
                    {item.label === 'My Cart' && cartCount > 0 && (
                      <span className="ml-auto text-[10px] font-bold bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-300 px-1.5 py-0.5 rounded-full">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                );
              })}

              {/* Admin Dashboard (only if admin) */}
              {currentUser?.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={closeDrawer}
                  aria-current={location.pathname === '/admin' ? 'page' : undefined}
                  className="flex items-center gap-3 px-5 py-3 text-sm font-medium text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-slate-800 transition"
                >
                  <LayoutDashboard size={17} className="text-indigo-500 shrink-0" />
                  Admin Dashboard
                </Link>
              )}

              {/* Divider + Dark Mode + Auth */}
              <div className="mt-2 border-t border-gray-100 dark:border-slate-800 pt-2">
                {/* Dark Mode toggle */}
                <button
                  type="button"
                  onClick={toggleDarkMode}
                  aria-pressed={darkMode}
                  className="flex items-center gap-3 w-full px-5 py-3 text-sm font-medium text-gray-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50/60 dark:hover:bg-slate-800 transition"
                >
                  {darkMode ? (
                    <Sun size={17} className="text-yellow-500 shrink-0" />
                  ) : (
                    <Moon size={17} className="text-gray-400 shrink-0" />
                  )}
                  <span>Dark Mode</span>
                  <span
                    className={`ml-auto w-8 h-4 rounded-full relative transition-colors ${
                      darkMode ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-transform ${
                        darkMode ? 'translate-x-4' : 'translate-x-0.5'
                      }`}
                    />
                  </span>
                </button>

                {currentUser ? (
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      closeDrawer();
                    }}
                    className="flex items-center gap-3 w-full px-5 py-3 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                  >
                    <LogOut size={17} className="shrink-0" />
                    Logout
                  </button>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={closeDrawer}
                      className="flex items-center gap-3 px-5 py-3 text-sm font-medium text-gray-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50/60 dark:hover:bg-slate-800 transition"
                    >
                      <LogIn size={17} className="text-gray-400 shrink-0" />
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={closeDrawer}
                      className="flex items-center gap-3 px-5 py-3 text-sm font-medium text-gray-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50/60 dark:hover:bg-slate-800 transition"
                    >
                      <UserPlus size={17} className="text-gray-400 shrink-0" />
                      Create Account
                    </Link>
                  </>
                )}
              </div>
            </nav>

            {/* Drawer footer */}
            <div className="px-5 py-4 border-t border-gray-100 text-xs text-gray-400">
              &copy; {new Date().getFullYear()} Shopora. All rights reserved.
            </div>
          </div>
        </div>
      )}
    </>
  );
}
