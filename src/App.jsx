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
