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
  Sparkles,
  Monitor,
  Shirt,
  Sofa,
  Sparkle,
  Dumbbell,
  BookOpen,
  ShoppingCart,
  ClipboardList,
  MapPin,
  UserCircle,
  Moon,
  Sun,
  LogOut,
  LayoutDashboard,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';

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

// ─── Mobile drawer nav – browsing links ──────────────────────────────────────
const DRAWER_BROWSE = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'All Categories', href: '/products', icon: Grid3X3 },
  { label: "Today's Deals", href: '/products?deals=true', icon: Flame },
  { label: 'New Arrivals', href: '/products?sort=newest', icon: Sparkles },
  { label: 'Electronics', href: '/products?category=electronics', icon: Monitor },
  { label: 'Fashion', href: '/products?category=fashion', icon: Shirt },
  { label: 'Home & Living', href: '/products?category=home-living', icon: Sofa },
  { label: 'Beauty', href: '/products?category=beauty', icon: Sparkle },
  { label: 'Sports', href: '/products?category=sports', icon: Dumbbell },
  { label: 'Books', href: '/products?category=books', icon: BookOpen },
];

const DRAWER_ACCOUNT = [
  { label: 'Wishlist', href: '/wishlist', icon: Heart },
  { label: 'My Cart', href: '/cart', icon: ShoppingCart },
  { label: 'My Orders', href: '/orders', icon: ClipboardList },
  { label: 'Addresses', href: '/account', icon: MapPin },
  { label: 'My Account', href: '/account', icon: UserCircle },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount, wishlistCount, darkMode, toggleDarkMode, currentUser, logout } = useStore();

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
      e.preventDefault();
      const q = query.trim();
      if (q) navigate(`/products?q=${encodeURIComponent(q)}`);
    },
    [query, navigate]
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
              className="flex items-center gap-2 shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
              aria-label="Shopora – go to homepage"
            >
              <img
                src="/images/brand/shopora-mark.svg"
                alt=""
                aria-hidden="true"
                className="w-8 h-8"
              />
              <span className="hidden sm:flex flex-col leading-none">
                <span className="text-[17px] font-bold text-gray-900 dark:text-white tracking-tight">
                  Shopora
                </span>
                <span className="text-[9px] text-indigo-500 font-medium tracking-wide">
                  Shop Smart. Live Better.
                </span>
              </span>
            </Link>

            {/* Search – desktop */}
            <form
              onSubmit={handleSearch}
              role="search"
              className="hidden md:flex flex-1 max-w-2xl mx-auto relative"
            >
              <label htmlFor="main-search" className="sr-only">
                Search for products, brands and more
              </label>
              <input
                id="main-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for products, brands and more..."
                className="w-full h-9 pl-4 pr-10 text-sm border border-gray-300 rounded-lg bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="absolute right-0 top-0 h-9 w-10 flex items-center justify-center text-gray-500 hover:text-indigo-600 transition"
              >
                <Search size={16} />
              </button>
            </form>

            {/* Right controls */}
            <div className="flex items-center gap-1 sm:gap-2 ml-auto md:ml-0 shrink-0">

              {/* Wishlist – desktop only */}
              <Link
                to="/wishlist"
                aria-label={`Wishlist (${wishlistCount} items)`}
                className="hidden md:flex flex-col items-center gap-0.5 px-2 py-1 rounded hover:bg-gray-50 transition text-gray-600 hover:text-indigo-600 relative"
              >
                <div className="relative">
                  <Heart size={18} />
                  {wishlistCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 text-[9px] font-bold bg-indigo-600 text-white rounded-full flex items-center justify-center leading-none">
                      {wishlistCount > 9 ? '9+' : wishlistCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-medium text-gray-500">Wishlist</span>
              </Link>

              {/* Cart */}
              <Link
                to="/cart"
                aria-label={`Cart (${cartCount} items)`}
                className="flex flex-col items-center gap-0.5 px-2 py-1 rounded hover:bg-gray-50 transition text-gray-600 hover:text-indigo-600 relative"
              >
                <div className="relative">
                  <ShoppingBag size={18} />
                  {cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 text-[9px] font-bold bg-red-500 text-white rounded-full flex items-center justify-center leading-none">
                      {cartCount > 9 ? '9+' : cartCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-medium text-gray-500 hidden sm:block">Cart</span>
              </Link>

              {/* Account – desktop only */}
              <Link
                to="/login"
                aria-label="My account"
                className="hidden md:flex flex-col items-center gap-0.5 px-2 py-1 rounded hover:bg-gray-50 transition text-gray-600 hover:text-indigo-600"
              >
                <User size={18} />
                <span className="text-[10px] font-medium text-gray-500">Account</span>
              </Link>

              {/* Hamburger – mobile only */}
              <button
                ref={hamburgerRef}
                onClick={openDrawer}
                aria-label="Open navigation menu"
                aria-expanded={drawerOpen}
                aria-controls="mobile-drawer"
                className="md:hidden flex items-center justify-center w-9 h-9 rounded hover:bg-gray-100 transition text-gray-700"
              >
                <Menu size={20} />
              </button>
            </div>
          </div>

          {/* Mobile search row */}
          <div className="md:hidden pb-2">
            <form onSubmit={handleSearch} role="search" className="relative">
              <label htmlFor="mobile-search" className="sr-only">
                Search for products
              </label>
              <input
                id="mobile-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full h-9 pl-4 pr-10 text-sm border border-gray-300 rounded-lg bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="absolute right-0 top-0 h-9 w-10 flex items-center justify-center text-gray-500 hover:text-indigo-600 transition"
              >
                <Search size={16} />
              </button>
            </form>
          </div>
        </div>

        {/* ── Category nav row (desktop) ─────────────────────────────────── */}
        <nav aria-label="Product categories" className="hidden md:block border-t border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-0 overflow-x-auto scrollbar-hide">
            {NAV_CATEGORIES.map((item) => (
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
                className="flex items-center gap-2"
                aria-label="Shopora – go to homepage"
              >
                <img src="/images/brand/shopora-mark.svg" alt="" aria-hidden="true" className="w-8 h-8" />
                <span>
                  <span className="text-[15px] font-bold text-gray-900 dark:text-white block leading-none">Shopora</span>
                  <span className="text-[9px] text-indigo-500 font-medium">Shop Smart. Live Better.</span>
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

            {/* Browse links */}
            <nav aria-label="Mobile navigation" className="flex-1 py-2">
              <div className="px-4 py-2">
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Browse</span>
              </div>
              {DRAWER_BROWSE.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href + item.label}
                    to={item.href}
                    onClick={closeDrawer}
                    className="flex items-center gap-3 px-5 py-3 text-sm font-medium text-gray-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 transition"
                  >
                    <Icon size={16} className="text-gray-400 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}

              {/* Account & Utilities */}
              <div className="mt-2 border-t border-gray-100 pt-2">
                <div className="px-4 py-2">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Account</span>
                </div>
                {DRAWER_ACCOUNT.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href + item.label}
                      to={item.href}
                      onClick={closeDrawer}
                      className="flex items-center gap-3 px-5 py-3 text-sm font-medium text-gray-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 transition"
                    >
                      <Icon size={16} className="text-gray-400 shrink-0" />
                      {item.label}
                      {item.label === 'Wishlist' && wishlistCount > 0 && (
                        <span className="ml-auto text-[10px] font-bold bg-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded-full">{wishlistCount}</span>
                      )}
                      {item.label === 'My Cart' && cartCount > 0 && (
                        <span className="ml-auto text-[10px] font-bold bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full">{cartCount}</span>
                      )}
                    </Link>
                  );
                })}
              </div>

              {/* Admin Dashboard (only if admin) */}
              {currentUser?.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={closeDrawer}
                  className="flex items-center gap-3 px-5 py-3 text-sm font-medium text-indigo-700 hover:bg-indigo-50 transition"
                >
                  <LayoutDashboard size={16} className="text-indigo-400 shrink-0" />
                  Admin Dashboard
                </Link>
              )}

              {/* Utilities section */}
              <div className="mt-2 border-t border-gray-100 pt-2">
                <div className="px-4 py-2">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Settings</span>
                </div>

                {/* Dark Mode toggle */}
                <button
                  onClick={toggleDarkMode}
                  className="flex items-center gap-3 w-full px-5 py-3 text-sm font-medium text-gray-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 transition"
                >
                  {darkMode ? (
                    <Sun size={16} className="text-yellow-500 shrink-0" />
                  ) : (
                    <Moon size={16} className="text-gray-400 shrink-0" />
                  )}
                  {darkMode ? 'Light Mode' : 'Dark Mode'}
                  <span
                    className={`ml-auto w-8 h-4 rounded-full relative transition-colors ${
                      darkMode ? 'bg-indigo-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-transform ${
                        darkMode ? 'translate-x-4' : 'translate-x-0.5'
                      }`}
                    />
                  </span>
                </button>

                {/* Logout (only when logged in) */}
                {currentUser && (
                  <button
                    onClick={() => {
                      logout();
                      closeDrawer();
                    }}
                    className="flex items-center gap-3 w-full px-5 py-3 text-sm font-medium text-red-600 hover:bg-red-50 transition"
                  >
                    <LogOut size={16} className="shrink-0" />
                    Logout
                  </button>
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
