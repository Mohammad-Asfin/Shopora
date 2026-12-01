import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ClipboardList,
  Users,
  AlertTriangle,
  BarChart3,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  getProducts,
  getCategories,
  getLowStockProducts,
} from '../services/mockDataService';
import { formatINR } from '../utils/pricing';
import SalesOverviewChart from '../components/admin/SalesOverviewChart';
import Footer from '../components/layout/Footer';

const SIDEBAR_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'orders', label: 'Orders', icon: ClipboardList },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'low-stock', label: 'Low Stock', icon: AlertTriangle },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

const ORDER_FILTERS = [
  { id: 'all', label: 'All Orders' },
  { id: 'active', label: 'Active (Excl. Cancelled)' },
  { id: 'delivered', label: 'Delivered Only' },
];

const STATUS_BADGE_MAP = {
  Delivered: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300',
  Processing: 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300',
  Cancelled: 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300',
};

/**
 * Access-denied state shown to authenticated non-admin users attempting to visit /admin.
 */
export function AdminAccessDenied({ user }) {
  return (
    <main id="main-content" className="bg-gray-50 dark:bg-slate-950 flex-1 flex flex-col">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-10 flex-1 flex flex-col justify-center">
        <section
          aria-labelledby="admin-denied-heading"
          className="max-w-lg mx-auto w-full bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-4 shadow-sm"
        >
          <div className="w-14 h-14 rounded-2xl bg-red-50 dark:bg-red-950/40 flex items-center justify-center mx-auto">
            <ShieldAlert size={28} className="text-red-600 dark:text-red-400" aria-hidden="true" />
          </div>
          <h1
            id="admin-denied-heading"
            className="text-xl font-bold text-gray-900 dark:text-white"
          >
            Admin Access Required
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Signed in as <span className="font-semibold text-gray-800 dark:text-slate-200">{user?.email}</span> ({user?.role || 'customer'}). Only accounts with the <code className="text-xs px-1.5 py-0.5 rounded bg-gray-100 dark:bg-slate-800">admin</code> role can view the Admin Dashboard.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              Return to Storefront
            </Link>
            <Link
              to="/orders"
              className="w-full sm:w-auto inline-flex items-center justify-center border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 text-sm font-semibold px-5 py-2.5 rounded-xl transition"
            >
              My Orders
            </Link>
          </div>
        </section>
      </div>
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pb-4">
        <Footer />
      </div>
    </main>
  );
}

/**
 * Admin Dashboard Page — Reference-matched to Screen 13 (Admin Dashboard Desktop).
 * Uses real mock data from mockDataService and StoreContext without fabricated metrics.
 */
export default function AdminDashboardPage() {
  const { currentUser, orders, allUsers } = useStore();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [orderFilter, setOrderFilter] = useState('all');

  const products = useMemo(() => getProducts(), []);
  const categories = useMemo(() => getCategories(), []);
  const lowStockProducts = useMemo(() => {
    const items = getLowStockProducts(5);
    return [...items].sort((a, b) => {
      const aAlert = a.stock <= 5 ? a.stock : a.adminLowStockAlert;
      const bAlert = b.stock <= 5 ? b.stock : b.adminLowStockAlert;
      return aAlert - bAlert;
    });
  }, []);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'active') {
      return orders.filter((o) => o.status !== 'Cancelled');
    }
    if (orderFilter === 'delivered') {
      return orders.filter((o) => o.status === 'Delivered');
    }
    return orders;
  }, [orders, orderFilter]);

  const metrics = useMemo(() => {
    const nonCancelled = filteredOrders.filter((o) => o.status !== 'Cancelled');
    const revenue = nonCancelled.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const deliveredCount = filteredOrders.filter((o) => o.status === 'Delivered').length;
    const processingCount = filteredOrders.filter((o) => o.status === 'Processing').length;
    const cancelledCount = filteredOrders.filter((o) => o.status === 'Cancelled').length;
    return {
      totalOrders: filteredOrders.length,
      totalRevenue: revenue,
      deliveredCount,
      processingCount,
      cancelledCount,
    };
  }, [filteredOrders]);

  const categoryRows = useMemo(() => {
    return categories.map((cat) => ({
      ...cat,
      productCount: products.filter(
        (p) =>
          p.category.toLowerCase() === cat.slug.toLowerCase() ||
          p.subcategory.toLowerCase() === cat.slug.toLowerCase()
      ).length,
    }));
  }, [categories, products]);

  const activeNav = SIDEBAR_ITEMS.find((item) => item.id === activeTab) || SIDEBAR_ITEMS[0];

  return (
    <main id="main-content" className="bg-gray-50 dark:bg-slate-950 flex-1 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-6">
        {/* Dashboard Shell matching Screen 13 */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden flex flex-col lg:flex-row min-h-[580px]">
          {/* Left Dark Navy Sidebar (Desktop) */}
          <aside
            aria-label="Admin navigation"
            className="hidden lg:flex lg:w-60 bg-slate-900 text-slate-200 flex-col justify-between p-4 shrink-0 border-r border-slate-800"
          >
            <div className="space-y-6">
              {/* Brand header inside sidebar matching Screen 13 */}
              <div className="flex items-center gap-2.5 px-2 pt-1">
                <img
                  src="/images/brand/shopora-mark.svg"
                  alt=""
                  aria-hidden="true"
                  className="w-8 h-8 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white leading-none">Shopora</div>
                  <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                    Shop Smart. Live Better.
                  </div>
                </div>
              </div>

              {/* Sidebar Nav Links */}
              <nav className="space-y-1">
                {SIDEBAR_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-indigo-400 ${
                        active
                          ? 'bg-slate-800 text-white font-semibold shadow-sm'
                          : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                      }`}
                    >
                      <Icon
                        size={17}
                        className={active ? 'text-indigo-400 shrink-0' : 'text-slate-400 shrink-0'}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                      {item.id === 'low-stock' && lowStockProducts.length > 0 && (
                        <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-red-500/20 text-red-300">
                          {lowStockProducts.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-2">
              <Link
                to="/"
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition"
              >
                <ArrowLeft size={14} aria-hidden="true" />
                Back to Storefront
              </Link>
            </div>
          </aside>

          {/* Mobile / Tablet Section Switcher */}
          <div className="lg:hidden bg-slate-900 text-slate-200 px-3 py-2.5 border-b border-slate-800">
            <div className="flex items-center justify-between gap-2 mb-2 px-1">
              <span className="text-xs font-bold text-white">Admin Navigation</span>
              <Link
                to="/"
                className="text-[11px] font-medium text-indigo-300 hover:underline inline-flex items-center gap-1"
              >
                <ArrowLeft size={12} aria-hidden="true" />
                Storefront
              </Link>
            </div>
            <nav
              aria-label="Admin sections"
              className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide"
            >
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                      active
                        ? 'bg-indigo-600 text-white font-semibold'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Icon size={13} aria-hidden="true" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Main Dashboard Panel */}
          <div className="flex-1 p-5 sm:p-6 space-y-6 bg-gray-50/50 dark:bg-slate-950/40 min-w-0">
            {/* Top Heading Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                  {activeNav.label}
                </h1>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                  Signed in as {currentUser?.name || 'Admin'} ({currentUser?.email})
                </p>
              </div>

              {(activeTab === 'dashboard' || activeTab === 'analytics' || activeTab === 'orders') && (
                <div className="flex items-center gap-2">
                  <label htmlFor="admin-order-filter" className="text-xs font-medium text-gray-600 dark:text-slate-300">
                    Orders:
                  </label>
                  <select
                    id="admin-order-filter"
                    value={orderFilter}
                    onChange={(e) => setOrderFilter(e.target.value)}
                    className="h-9 px-3 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-gray-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {ORDER_FILTERS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* ── TAB 1: DASHBOARD OVERVIEW (Screen 13) ───────────────────────── */}
            {activeTab === 'dashboard' && (
              <div className="space-y-5">
                {/* 4 KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {/* Total Orders */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-left bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 hover:border-indigo-300 dark:hover:border-slate-700 transition focus-visible:outline-2 focus-visible:outline-indigo-500"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-gray-500 dark:text-slate-400">
                        Total Orders
                      </span>
                      <ChevronRight size={15} className="text-gray-400" aria-hidden="true" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mt-1.5">
                      {metrics.totalOrders}
                    </div>
                    <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 mt-1">
                      {metrics.deliveredCount} delivered · {metrics.processingCount} processing
                    </div>
                  </button>

                  {/* Total Revenue */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('analytics')}
                    className="text-left bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 hover:border-indigo-300 dark:hover:border-slate-700 transition focus-visible:outline-2 focus-visible:outline-indigo-500"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-gray-500 dark:text-slate-400">
                        Total Revenue
                      </span>
                      <ChevronRight size={15} className="text-gray-400" aria-hidden="true" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mt-1.5">
                      {formatINR(metrics.totalRevenue)}
                    </div>
                    <div className="text-[11px] font-medium text-gray-500 dark:text-slate-400 mt-1">
                      Excludes {metrics.cancelledCount} cancelled
                    </div>
                  </button>

                  {/* Total Products */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('products')}
                    className="text-left bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 hover:border-indigo-300 dark:hover:border-slate-700 transition focus-visible:outline-2 focus-visible:outline-indigo-500"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-gray-500 dark:text-slate-400">
                        Total Products
                      </span>
                      <ChevronRight size={15} className="text-gray-400" aria-hidden="true" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mt-1.5">
                      {products.length}
                    </div>
                    <div className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 mt-1">
                      Across {categories.length} categories
                    </div>
                  </button>

                  {/* Low Stock */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('low-stock')}
                    className="text-left bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 hover:border-red-300 dark:hover:border-red-900/60 transition focus-visible:outline-2 focus-visible:outline-indigo-500"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-gray-500 dark:text-slate-400">
                        Low Stock
                      </span>
                      <ChevronRight size={15} className="text-gray-400" aria-hidden="true" />
                    </div>
                    <div className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1.5">
                      {lowStockProducts.length}
                    </div>
                    <div className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 mt-1">
                      View
                    </div>
                  </button>
                </div>

                {/* Second Row: Sales Overview Chart + Low Stock Products Card */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                  <div className="xl:col-span-6">
                    <SalesOverviewChart orders={filteredOrders} />
                  </div>

                  <section
                    aria-labelledby="low-stock-heading"
                    className="xl:col-span-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <h2
                          id="low-stock-heading"
                          className="text-base font-bold text-gray-900 dark:text-white"
                        >
                          Low Stock Products
                        </h2>
                        <span className="text-[11px] text-gray-500 dark:text-slate-400">
                          Alert threshold &le; 5
                        </span>
                      </div>

                      {lowStockProducts.length === 0 ? (
                        <p className="text-xs text-gray-500 dark:text-slate-400 py-8 text-center">
                          All products are well-stocked.
                        </p>
                      ) : (
                        <ul className="divide-y divide-gray-100 dark:divide-slate-800">
                          {lowStockProducts.slice(0, 4).map((prod) => {
                            const leftCount =
                              prod.stock <= 5 ? prod.stock : prod.adminLowStockAlert;
                            return (
                              <li
                                key={prod.id}
                                className="py-2.5 flex items-center justify-between gap-3"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <img
                                    src={prod.thumbnail}
                                    alt={prod.name}
                                    className="w-9 h-9 rounded-lg object-contain bg-gray-50 dark:bg-slate-800 p-1 shrink-0"
                                  />
                                  <span className="text-xs sm:text-sm font-medium text-gray-800 dark:text-slate-200 truncate">
                                    {prod.name}
                                  </span>
                                </div>
                                <span className="text-xs font-bold text-red-600 dark:text-red-400 shrink-0">
                                  {leftCount} left
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>

                    {lowStockProducts.length > 0 && (
                      <div className="pt-3 mt-2 border-t border-gray-100 dark:border-slate-800 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setActiveTab('low-stock')}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
                        >
                          View All
                          <ArrowRight size={13} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </section>
                </div>
              </div>
            )}

            {/* ── TAB 2: PRODUCTS (Read-only catalog summary) ─────────────────── */}
            {activeTab === 'products' && (
              <section
                aria-label="Catalog products summary"
                className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden"
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead className="bg-gray-50 dark:bg-slate-800/70 text-gray-600 dark:text-slate-300 border-b border-gray-200 dark:border-slate-800">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Product</th>
                        <th className="py-3 px-4 font-semibold">Category</th>
                        <th className="py-3 px-4 font-semibold">Price</th>
                        <th className="py-3 px-4 font-semibold">Stock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-gray-50/70 dark:hover:bg-slate-800/40">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={p.thumbnail}
                                alt=""
                                aria-hidden="true"
                                className="w-8 h-8 rounded object-contain bg-gray-50 dark:bg-slate-800 p-0.5 shrink-0"
                              />
                              <span className="font-medium text-gray-900 dark:text-white">
                                {p.name}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 capitalize text-gray-600 dark:text-slate-300">
                            {p.category}
                          </td>
                          <td className="py-3 px-4 font-semibold text-gray-900 dark:text-white">
                            {formatINR(p.price)}
                          </td>
                          <td className="py-3 px-4 text-gray-700 dark:text-slate-200">
                            {p.stock} units
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* ── TAB 3: CATEGORIES ───────────────────────────────────────────── */}
            {activeTab === 'categories' && (
              <section
                aria-label="Categories summary"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5"
              >
                {categoryRows.map((cat) => (
                  <div
                    key={cat.id}
                    className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-4 flex items-center gap-3"
                  >
                    <img
                      src={cat.image}
                      alt=""
                      aria-hidden="true"
                      className="w-10 h-10 rounded-lg object-contain bg-gray-50 dark:bg-slate-800 p-1 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-gray-900 dark:text-white truncate">
                        {cat.name}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-slate-400">
                        {cat.productCount} {cat.productCount === 1 ? 'product' : 'products'}
                      </div>
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* ── TAB 4: ORDERS ───────────────────────────────────────────────── */}
            {activeTab === 'orders' && (
              <section
                aria-label="Orders summary"
                className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden"
              >
                {filteredOrders.length === 0 ? (
                  <div className="p-10 text-center text-sm text-gray-500 dark:text-slate-400">
                    No orders match the selected filter.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead className="bg-gray-50 dark:bg-slate-800/70 text-gray-600 dark:text-slate-300 border-b border-gray-200 dark:border-slate-800">
                        <tr>
                          <th className="py-3 px-4 font-semibold">Order ID</th>
                          <th className="py-3 px-4 font-semibold">Date</th>
                          <th className="py-3 px-4 font-semibold">Status</th>
                          <th className="py-3 px-4 font-semibold">Payment</th>
                          <th className="py-3 px-4 font-semibold text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                        {filteredOrders.map((order) => (
                          <tr key={order.id} className="hover:bg-gray-50/70 dark:hover:bg-slate-800/40">
                            <td className="py-3 px-4 font-bold text-gray-900 dark:text-white">
                              {order.orderNumber}
                            </td>
                            <td className="py-3 px-4 text-gray-600 dark:text-slate-300">
                              {order.date}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                  STATUS_BADGE_MAP[order.status] ||
                                  'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300'
                                }`}
                              >
                                {order.status}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-gray-600 dark:text-slate-300">
                              {order.paymentMethod}
                            </td>
                            <td className="py-3 px-4 font-bold text-gray-900 dark:text-white text-right">
                              {formatINR(order.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {/* ── TAB 5: USERS ────────────────────────────────────────────────── */}
            {activeTab === 'users' && (
              <section
                aria-label="Mock users summary"
                className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden"
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead className="bg-gray-50 dark:bg-slate-800/70 text-gray-600 dark:text-slate-300 border-b border-gray-200 dark:border-slate-800">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Name</th>
                        <th className="py-3 px-4 font-semibold">Email</th>
                        <th className="py-3 px-4 font-semibold">Role</th>
                        <th className="py-3 px-4 font-semibold">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                      {allUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-gray-50/70 dark:hover:bg-slate-800/40">
                          <td className="py-3 px-4 font-semibold text-gray-900 dark:text-white">
                            {u.name}
                          </td>
                          <td className="py-3 px-4 text-gray-600 dark:text-slate-300">
                            {u.email}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-md text-[11px] font-semibold capitalize ${
                                u.role === 'admin'
                                  ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                                  : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300'
                              }`}
                            >
                              {u.role || 'customer'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-500 dark:text-slate-400">
                            {u.joinedDate || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* ── TAB 6: LOW STOCK ────────────────────────────────────────────── */}
            {activeTab === 'low-stock' && (
              <section
                aria-label="Low stock products list"
                className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden"
              >
                {lowStockProducts.length === 0 ? (
                  <div className="p-10 text-center text-sm text-gray-500 dark:text-slate-400">
                    No low stock alerts right now.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead className="bg-gray-50 dark:bg-slate-800/70 text-gray-600 dark:text-slate-300 border-b border-gray-200 dark:border-slate-800">
                        <tr>
                          <th className="py-3 px-4 font-semibold">Product</th>
                          <th className="py-3 px-4 font-semibold">Category</th>
                          <th className="py-3 px-4 font-semibold">Catalog Stock</th>
                          <th className="py-3 px-4 font-semibold">Alert Threshold</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                        {lowStockProducts.map((p) => {
                          const leftCount = p.stock <= 5 ? p.stock : p.adminLowStockAlert;
                          return (
                            <tr key={p.id} className="hover:bg-gray-50/70 dark:hover:bg-slate-800/40">
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-2.5">
                                  <img
                                    src={p.thumbnail}
                                    alt=""
                                    aria-hidden="true"
                                    className="w-8 h-8 rounded object-contain bg-gray-50 dark:bg-slate-800 p-0.5 shrink-0"
                                  />
                                  <span className="font-medium text-gray-900 dark:text-white">
                                    {p.name}
                                  </span>
                                </div>
                              </td>
                              <td className="py-3 px-4 capitalize text-gray-600 dark:text-slate-300">
                                {p.category}
                              </td>
                              <td className="py-3 px-4 text-gray-700 dark:text-slate-200">
                                {p.stock} units
                              </td>
                              <td className="py-3 px-4 font-bold text-red-600 dark:text-red-400">
                                {leftCount} left
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {/* ── TAB 7: ANALYTICS ────────────────────────────────────────────── */}
            {activeTab === 'analytics' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4">
                    <div className="text-xs font-medium text-gray-500 dark:text-slate-400">
                      Delivered Orders
                    </div>
                    <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                      {metrics.deliveredCount}
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4">
                    <div className="text-xs font-medium text-gray-500 dark:text-slate-400">
                      Processing Orders
                    </div>
                    <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                      {metrics.processingCount}
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4">
                    <div className="text-xs font-medium text-gray-500 dark:text-slate-400">
                      Cancelled Orders
                    </div>
                    <div className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">
                      {metrics.cancelledCount}
                    </div>
                  </div>
                </div>
                <SalesOverviewChart orders={filteredOrders} />
              </div>
            )}
          </div>
        </div>

        <Footer />
      </div>
    </main>
  );
}
