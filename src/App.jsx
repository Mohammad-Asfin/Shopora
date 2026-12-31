import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useSearchParams, useLocation } from 'react-router-dom';
import { useStore } from './context/StoreContext';
import Navbar from './components/layout/Navbar';
import HomePage from './pages/HomePage';
import ProductListingPage from './pages/ProductListingPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CartPage from './pages/CartPage';
import WishlistPage from './pages/WishlistPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { ContactPage, TermsPage, PrivacyPage, NotFoundPage } from './pages/InfoPages';

// Code-split secondary & heavy routes to reduce initial storefront bundle size
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const OrderSuccessPage = lazy(() => import('./pages/OrderSuccessPage'));
const MyOrdersPage = lazy(() => import('./pages/MyOrdersPage'));
const AddressBookPage = lazy(() => import('./pages/AddressBookPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const AdminAccessDenied = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminAccessDenied }))
);

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex-1 flex items-center justify-center py-20 text-sm text-gray-500 dark:text-slate-400"
    >
      Loading...
    </div>
  );
}

function ApiStatusBanner() {
  const { isApiMode, apiStatus, apiError, clearApiError, retryApiConnection, switchDataSource } = useStore();
  if (!isApiMode || (!apiError && apiStatus !== 'offline')) return null;

  return (
    <div
      role="alert"
      className="bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-800 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-100"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong className="font-semibold">Backend API mode:</strong>{' '}
          {apiError || 'Unable to connect to the Spring Boot server. Mock data remains preserved.'}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={retryApiConnection}
            className="px-2.5 py-1 rounded-md border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-amber-900 dark:text-amber-100 font-semibold hover:bg-amber-100 dark:hover:bg-amber-900/40 transition"
          >
            Retry
          </button>
          <button
            type="button"
            onClick={() => switchDataSource('mock')}
            className="px-2.5 py-1 rounded-md bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition"
          >
            Switch to Mock Mode
          </button>
          {apiStatus !== 'offline' && (
            <button
              type="button"
              onClick={clearApiError}
              className="px-2 py-1 text-amber-700 dark:text-amber-300 hover:underline"
            >
              Dismiss
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Root application shell with accessible skip link and route-level code splitting.
 */
export default function App() {
  const location = useLocation();
  const { currentUser } = useStore();
  const isAdminShell =
    (location.pathname === '/admin' && currentUser?.role === 'admin') ||
    location.pathname === '/admin/login';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-indigo-600 focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>
      <ApiStatusBanner />
      {!isAdminShell && <Navbar />}
      <Suspense fallback={<RouteLoadingFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductListingPage />} />
          <Route path="/products/:slug" element={<ProductDetailsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-success" element={<OrderSuccessPage />} />
          <Route path="/orders" element={<MyOrdersPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/account" element={<AccountRoute />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminGuard />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </div>
  );
}

function AdminGuard() {
  const { currentUser } = useStore();
  if (!currentUser) {
    return <Navigate to="/admin/login" replace state={{ from: '/admin' }} />;
  }
  if (currentUser.role !== 'admin') {
    return <AdminAccessDenied user={currentUser} />;
  }
  return <AdminDashboardPage />;
}

function AccountRoute() {
  const [searchParams] = useSearchParams();
  if (searchParams.get('tab') === 'addresses') {
    return <AddressBookPage />;
  }
  return <AccountPage />;
}
