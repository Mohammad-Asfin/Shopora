import React from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  ClipboardList,
  MapPin,
  Heart,
  ShoppingBag,
  LogOut,
  LogIn,
  UserPlus,
  ShieldCheck,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Footer from '../components/layout/Footer';

/**
 * My Account hub (/account) when no specific sub-tab is active.
 */
export default function AccountPage() {
  const { currentUser, logout, cartCount, wishlistCount, orders, addresses } = useStore();

  const quickLinks = [
    {
      title: 'My Orders',
      description: `${orders.length} order${orders.length === 1 ? '' : 's'} tracked`,
      to: '/orders',
      icon: ClipboardList,
    },
    {
      title: 'Saved Addresses',
      description: `${addresses.length} shipping address${addresses.length === 1 ? '' : 'es'}`,
      to: '/account?tab=addresses',
      icon: MapPin,
    },
    {
      title: 'Wishlist',
      description: `${wishlistCount} saved item${wishlistCount === 1 ? '' : 's'}`,
      to: '/wishlist',
      icon: Heart,
    },
    {
      title: 'Shopping Cart',
      description: `${cartCount} item${cartCount === 1 ? '' : 's'} in cart`,
      to: '/cart',
      icon: ShoppingBag,
    },
  ];

  return (
    <main id="main-content" className="bg-gray-50 dark:bg-slate-950 flex-1 flex flex-col transition-colors">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10 flex-1 flex flex-col justify-between gap-10">
        <div className="space-y-6">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400">
            <Link to="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
              Home
            </Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span className="font-medium text-gray-900 dark:text-white">My Account</span>
          </nav>

          {/* Profile Summary Card */}
          <section
            aria-labelledby="account-heading"
            className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm"
          >
            {currentUser ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-indigo-600 text-white text-xl font-bold flex items-center justify-center shrink-0">
                    {currentUser.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h1 id="account-heading" className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white truncate">
                        {currentUser.name}
                      </h1>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 capitalize">
                        {currentUser.role === 'admin' && <ShieldCheck size={12} aria-hidden="true" />}
                        {currentUser.role || 'customer'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5 truncate">
                      {currentUser.email}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {currentUser.role === 'admin' && (
                    <Link
                      to="/admin"
                      className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                    >
                      Go to Admin Console
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-2 border border-gray-300 dark:border-slate-700 text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 px-4 py-2.5 rounded-xl transition focus-visible:outline-2 focus-visible:outline-indigo-500"
                  >
                    <LogOut size={16} aria-hidden="true" />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                    <User size={22} aria-hidden="true" />
                  </div>
                  <div>
                    <h1 id="account-heading" className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                      My Account
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">
                      Sign in to manage your profile, orders, and saved addresses.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                  >
                    <LogIn size={16} aria-hidden="true" />
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 text-sm font-semibold px-4 py-2.5 rounded-xl transition focus-visible:outline-2 focus-visible:outline-indigo-500"
                  >
                    <UserPlus size={16} aria-hidden="true" />
                    Create Account
                  </Link>
                </div>
              </div>
            )}
          </section>

          {/* Quick Links Grid */}
          <section aria-label="Account shortcuts" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-sm transition group focus-visible:outline-2 focus-visible:outline-indigo-500"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                    <Icon size={18} aria-hidden="true" />
                  </div>
                  <h2 className="text-sm font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                    {item.title}
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                    {item.description}
                  </p>
                </Link>
              );
            })}
          </section>
        </div>

        <Footer />
      </div>
    </main>
  );
}
