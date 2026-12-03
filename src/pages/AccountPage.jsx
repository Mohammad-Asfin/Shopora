import React from 'react';
import { Link } from 'react-router-dom';
import { User, LogIn, UserPlus, ChevronRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import CustomerAccountView from '../components/account/CustomerAccountView';
import AdminAccountView from '../components/account/AdminAccountView';
import Footer from '../components/layout/Footer';

/**
 * Role-aware Account page (/account).
 * Renders AdminAccountView for administrators, CustomerAccountView for customers,
 * or a clean sign-in prompt for guests.
 */
export default function AccountPage() {
  const { currentUser } = useStore();

  if (currentUser?.role === 'admin') {
    return <AdminAccountView user={currentUser} />;
  }

  if (currentUser) {
    return <CustomerAccountView user={currentUser} />;
  }

  return (
    <main id="main-content" className="bg-gray-50 dark:bg-slate-950 flex-1 flex flex-col transition-colors">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10 flex-1 flex flex-col justify-between gap-10">
        <div className="space-y-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400">
            <Link to="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
              Home
            </Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span className="font-medium text-gray-900 dark:text-white">My Account</span>
          </nav>

          <section
            aria-labelledby="guest-account-heading"
            className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 sm:p-10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <User size={24} aria-hidden="true" />
              </div>
              <div>
                <h1 id="guest-account-heading" className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                  Sign in to Your Shopora Account
                </h1>
                <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
                  View your order history, track deliveries, manage saved addresses, and update your profile.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
              >
                <LogIn size={16} aria-hidden="true" />
                Sign In
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 text-sm font-semibold px-5 py-2.5 rounded-xl transition focus-visible:outline-2 focus-visible:outline-indigo-500"
              >
                <UserPlus size={16} aria-hidden="true" />
                Create Account
              </Link>
            </div>
          </section>
        </div>

        <Footer />
      </div>
    </main>
  );
}
