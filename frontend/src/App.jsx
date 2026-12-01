import React from 'react';
import { Routes, Route, Navigate, useSearchParams, useLocation } from 'react-router-dom';
import { useStore } from './context/StoreContext';
import Navbar from './components/layout/Navbar';
import HomePage from './pages/HomePage';
import ProductListingPage from './pages/ProductListingPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import MyOrdersPage from './pages/MyOrdersPage';
import WishlistPage from './pages/WishlistPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AddressBookPage from './pages/AddressBookPage';
import AdminDashboardPage, { AdminAccessDenied } from './pages/AdminDashboardPage';
import AdminLoginPage from './pages/AdminLoginPage';

/**
 * Root application shell.
 * HomePage (Step 2), ProductListingPage (Step 3), ProductDetailsPage (Step 4),
 * CartPage (Step 5), CheckoutPage (Step 6), OrderSuccessPage (Step 7),
 * MyOrdersPage (Step 8), WishlistPage (Step 9), LoginPage (Step 11),
 * RegisterPage (Step 12), AddressBookPage (Step 13), and AdminDashboardPage (Step 14) are implemented.
 */
export default function App() {
  const location = useLocation();
  const { currentUser } = useStore();
  const isAdminShell =
    (location.pathname === '/admin' && currentUser?.role === 'admin') ||
    location.pathname === '/admin/login';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex flex-col">
      {!isAdminShell && <Navbar />}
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
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminGuard />} />
        <Route path="*" element={<PlaceholderPage title="Page Not Found" />} />
      </Routes>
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
  return <PlaceholderPage title="My Account" />;
}

function PlaceholderPage({ title }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center py-24 px-4 text-center">
      <img src="/images/brand/shopora-mark.svg" alt="Shopora" className="w-16 h-16 mb-4 opacity-80" />
      <h1 className="text-xl font-bold text-gray-800 mb-2">{title}</h1>
      <p className="text-sm text-gray-500">This page will be implemented in an upcoming step.</p>
    </div>
  );
}
