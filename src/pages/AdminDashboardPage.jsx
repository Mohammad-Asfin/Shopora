import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ClipboardList,
  Users,
  AlertTriangle,
  BarChart3,
  ArrowLeft,
  ShieldAlert,
  Search,
  Bell,
  Sun,
  Moon,
  ExternalLink,
  LogOut,
  Calendar,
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

const LOW_STOCK_THRESHOLD = 5;

const SIDEBAR_GROUPS = [
  {
    group: null,
    items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    group: 'Catalog',
    items: [
      { id: 'products', label: 'Products', icon: Package },
      { id: 'categories', label: 'Categories', icon: FolderTree },
      { id: 'low-stock', label: 'Low Stock', icon: AlertTriangle },
    ],
  },
  {
    group: 'Sales',
    items: [
      { id: 'orders', label: 'Orders', icon: ClipboardList },
      { id: 'users', label: 'Users', icon: Users },
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    ],
  },
];

const ALL_TABS = SIDEBAR_GROUPS.flatMap((g) => g.items);

const DATE_RANGES = [
  { id: '7d', label: '7D', days: 7, description: 'Last 7 days' },
  { id: '30d', label: '30D', days: 30, description: 'Last 30 days' },
  { id: '90d', label: '90D', days: 90, description: 'Last 90 days' },
  { id: 'all', label: 'All', days: null, description: 'All time' },
];

const STATUS_BADGE_MAP = {
  Delivered: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300',
  Processing: 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300',
  Cancelled: 'bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300',
};

function parseLocalDateStart(yyyyMmDd) {
  const [y, m, d] = String(yyyyMmDd || '').split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

function parseLocalDateEnd(yyyyMmDd) {
  const [y, m, d] = String(yyyyMmDd || '').split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d, 23, 59, 59, 999);
}

function formatInputDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDisplayDate(yyyyMmDdOrDate) {
  const d =
    yyyyMmDdOrDate instanceof Date
      ? yyyyMmDdOrDate
      : parseLocalDateStart(yyyyMmDdOrDate);
  if (!d || Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}

function getPresetBounds(days) {
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1), 0, 0, 0, 0);
  return { start, end };
}

function filterOrdersByDateRange(orders, { mode, customRange }) {
  if (mode === 'all') return orders;

  let start = null;
  let end = null;

  if (mode === 'custom' && customRange?.start && customRange?.end) {
    start = parseLocalDateStart(customRange.start);
    end = parseLocalDateEnd(customRange.end);
  } else {
    const preset = DATE_RANGES.find((r) => r.id === mode);
    if (preset?.days) {
      const bounds = getPresetBounds(preset.days);
      start = bounds.start;
      end = bounds.end;
    }
  }

  if (!start || !end) return orders;

  return orders.filter((order) => {
    const parsed = new Date(order.date);
    if (Number.isNaN(parsed.getTime())) return false;
    return parsed >= start && parsed <= end;
  });
}

function getUrgencyLevel(product) {
  const alertVal = Number(product.adminLowStockAlert ?? product.stock);
  const stockVal = Number(product.stock ?? 0);
  if (stockVal <= 2 || alertVal <= 2) {
    return {
      isCritical: true,
      badgeClass: 'bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300',
      barClass: 'bg-red-600 dark:bg-red-500',
    };
  }
  return {
    isCritical: false,
    badgeClass: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300',
    barClass: 'bg-amber-500 dark:bg-amber-400',
  };
}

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
            Signed in as{' '}
            <span className="font-semibold text-gray-800 dark:text-slate-200">{user?.email}</span> (
            {user?.role || 'customer'}). Only accounts with the{' '}
            <code className="text-xs px-1.5 py-0.5 rounded bg-gray-100 dark:bg-slate-800">admin</code>{' '}
            role can view the Admin Dashboard.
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
 * Admin Dashboard Page — Step 14.1 refined layout matching the 1440px Admin Dashboard reference.
 * Uses only real mock data from mockDataService and StoreContext without fabricated trends.
 */
function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { currentUser, orders, allUsers, darkMode, toggleDarkMode, logout } = useStore();
  const initialTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(() =>
    ALL_TABS.some((t) => t.id === initialTab) ? initialTab : 'dashboard'
  );
  const [dateRange, setDateRange] = useState('all');
  const [customRange, setCustomRange] = useState(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [draftStart, setDraftStart] = useState(() => formatInputDate(getPresetBounds(30).start));
  const [draftEnd, setDraftEnd] = useState(() => formatInputDate(new Date()));
  const [dateError, setDateError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef(null);
  const profileRef = useRef(null);
  const calendarRef = useRef(null);

  const adminInitials = getInitials(currentUser?.name);

  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === 'Escape') {
        setSearchQuery('');
        setNotifOpen(false);
        setProfileOpen(false);
        setCalendarOpen(false);
      }
    }
    function handleMouseDown(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (calendarRef.current && !calendarRef.current.contains(e.target)) {
        setCalendarOpen(false);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);

  const products = useMemo(() => getProducts(), []);
  const categories = useMemo(() => getCategories(), []);
  const lowStockProducts = useMemo(() => {
    const items = getLowStockProducts(LOW_STOCK_THRESHOLD);
    return [...items].sort((a, b) => {
      const aUrgency = Math.min(a.stock, a.adminLowStockAlert);
      const bUrgency = Math.min(b.stock, b.adminLowStockAlert);
      if (aUrgency !== bUrgency) return aUrgency - bUrgency;
      return a.stock - b.stock;
    });
  }, []);

  const lowStockPercent = useMemo(() => {
    if (products.length === 0) return 0;
    return Math.round((lowStockProducts.length / products.length) * 100);
  }, [lowStockProducts.length, products.length]);

  const activeRangeObj = DATE_RANGES.find((r) => r.id === dateRange) || null;

  const activeRangeDays = useMemo(() => {
    if (dateRange === 'custom' && customRange?.start && customRange?.end) {
      const s = parseLocalDateStart(customRange.start);
      const e = parseLocalDateStart(customRange.end);
      if (s && e) {
        return Math.max(1, Math.round((e - s) / (24 * 60 * 60 * 1000)) + 1);
      }
    }
    return activeRangeObj?.days ?? null;
  }, [dateRange, customRange, activeRangeObj]);

  const activeRangeLabel = useMemo(() => {
    if (dateRange === 'custom' && customRange?.start && customRange?.end) {
      return `${formatDisplayDate(customRange.start)} – ${formatDisplayDate(customRange.end)}`;
    }
    if (activeRangeObj?.days) {
      const { start, end } = getPresetBounds(activeRangeObj.days);
      return `${activeRangeObj.description} (${formatDisplayDate(start)} – ${formatDisplayDate(end)})`;
    }
    return 'All time';
  }, [dateRange, customRange, activeRangeObj]);

  const filteredOrders = useMemo(() => {
    return filterOrdersByDateRange(orders, { mode: dateRange, customRange });
  }, [orders, dateRange, customRange]);

  function handleSelectPreset(presetId) {
    setDateRange(presetId);
    setDateError('');
    setCalendarOpen(false);
    const preset = DATE_RANGES.find((r) => r.id === presetId);
    if (preset?.days) {
      const { start, end } = getPresetBounds(preset.days);
      setDraftStart(formatInputDate(start));
      setDraftEnd(formatInputDate(end));
    }
  }

  function handleApplyCustomRange(e) {
    e.preventDefault();
    if (!draftStart || !draftEnd) {
      setDateError('Please select both a start date and an end date.');
      return;
    }
    if (draftEnd < draftStart) {
      setDateError('End date cannot be earlier than start date.');
      return;
    }
    setDateError('');
    setCustomRange({ start: draftStart, end: draftEnd });
    setDateRange('custom');
    setCalendarOpen(false);
  }

  function handleResetDateRange() {
    setDateError('');
    setCustomRange(null);
    setDateRange('all');
    setCalendarOpen(false);
  }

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

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];
    for (const o of orders) {
      if (o.orderNumber.toLowerCase().includes(q) || o.status.toLowerCase().includes(q)) {
        results.push({ type: 'Order', label: `${o.orderNumber} · ${o.status}`, tab: 'orders' });
      }
    }
    for (const p of products) {
      if (p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) {
        results.push({ type: 'Product', label: `${p.name} (Stock: ${p.stock})`, tab: 'products' });
      }
    }
    for (const u of allUsers) {
      if (u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) {
        results.push({ type: 'User', label: `${u.name} · ${u.email}`, tab: 'users' });
      }
    }
    return results.slice(0, 6);
  }, [searchQuery, orders, products, allUsers]);

  const activeNav = ALL_TABS.find((item) => item.id === activeTab) || ALL_TABS[0];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F6F7FB] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* ── Left Light/White Sidebar (Desktop) ──────────────────────────────── */}
      <aside
        aria-label="Admin navigation"
        className="hidden lg:flex lg:w-60 bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-300 flex-col justify-between shrink-0 border-r border-gray-200 dark:border-slate-800"
      >
        <div>
          {/* 64px Clickable Brand Header Cell aligned with Top Bar */}
          <div className="h-16 flex items-center px-3.5 border-b border-gray-200 dark:border-slate-800">
            <Link
              to="/admin"
              onClick={() => setActiveTab('dashboard')}
              aria-label="Shopora Admin console — return to Dashboard"
              className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800/70 transition focus-visible:outline-2 focus-visible:outline-indigo-500 w-full"
            >
              <img
                src="/images/brand/shopora-mark.svg"
                alt=""
                aria-hidden="true"
                className="w-8 h-8 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[16px] font-bold text-gray-900 dark:text-white leading-tight tracking-tight">
                  Shopora
                </div>
                <div className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 leading-tight">
                  Admin console
                </div>
              </div>
            </Link>
          </div>

          <nav className="p-3.5 space-y-1">
            {SIDEBAR_GROUPS.map((grp, gIdx) => (
              <div key={grp.group || `grp-${gIdx}`} className={grp.group ? 'pt-4' : ''}>
                {grp.group && (
                  <div className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">
                    {grp.group}
                  </div>
                )}
                <div className="space-y-1">
                  {grp.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveTab(item.id)}
                        aria-current={active ? 'page' : undefined}
                        className={`w-full h-10 flex items-center gap-3 px-3 rounded-[9px] text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                          active
                            ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold'
                            : 'text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
                        }`}
                      >
                        <Icon
                          size={18}
                          className={active ? 'text-indigo-600 dark:text-indigo-400 shrink-0' : 'text-gray-500 dark:text-slate-400 shrink-0'}
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                        {item.id === 'low-stock' && lowStockProducts.length > 0 && (
                          <span className="ml-auto bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 text-[11px] font-bold px-2 py-0.5 rounded-full leading-none">
                            {lowStockProducts.length}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Anchored bottom Admin identity block */}
        <div className="mt-auto p-4 border-t border-gray-200 dark:border-slate-800 flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="w-8 h-8 rounded-full bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center shrink-0"
          >
            {adminInitials}
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-semibold text-gray-900 dark:text-white truncate">
              {currentUser?.name || 'Admin Shopora'}
            </div>
            <div className="text-xs text-gray-500 dark:text-slate-400 truncate">
              {currentUser?.email || 'admin@shopora.com'}
            </div>
          </div>
          <Link
            to="/"
            aria-label="Back to storefront"
            title="Back to storefront"
            className="p-1.5 rounded-lg text-gray-500 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition focus-visible:outline-2 focus-visible:outline-indigo-500 shrink-0"
          >
            <ExternalLink size={16} aria-hidden="true" />
          </Link>
        </div>
      </aside>

      {/* ── Right Column: Top Bar + Main Content ────────────────────────────── */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile / Tablet Compact Header & Section Switcher */}
        <div className="lg:hidden bg-white dark:bg-slate-900 text-gray-800 dark:text-slate-200 px-3 py-3 border-b border-gray-200 dark:border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-1">
            <Link
              to="/admin"
              onClick={() => setActiveTab('dashboard')}
              aria-label="Shopora Admin console — return to Dashboard"
              className="flex items-center gap-2 px-1.5 py-1 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition focus-visible:outline-2 focus-visible:outline-indigo-500"
            >
              <img src="/images/brand/shopora-mark.svg" alt="" aria-hidden="true" className="w-7 h-7" />
              <div>
                <div className="text-sm font-bold text-gray-900 dark:text-white leading-none">Shopora</div>
                <div className="text-[10px] font-medium text-indigo-600 dark:text-indigo-400">Admin console</div>
              </div>
            </Link>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleDarkMode}
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                className="p-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-slate-200"
              >
                {darkMode ? <Sun size={15} /> : <Moon size={15} />}
              </button>
              <Link
                to="/"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-gray-700 dark:text-slate-200"
              >
                <ArrowLeft size={13} aria-hidden="true" />
                View storefront
              </Link>
            </div>
          </div>

          <nav
            aria-label="Admin sections"
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-hide"
          >
            {ALL_TABS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition ${
                    active
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold'
                      : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300'
                  }`}
                >
                  <Icon size={14} aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Admin Top Bar */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 px-4 sm:px-8 flex items-center justify-between gap-4 shrink-0">
          {/* Global Admin Search */}
          <div className="relative flex-1 max-w-md">
            <label htmlFor="admin-global-search" className="sr-only">
              Search orders, products, users
            </label>
            <div className="h-10 border border-gray-300 dark:border-slate-700 rounded-[10px] bg-gray-50 dark:bg-slate-800 flex items-center gap-2 px-3 focus-within:ring-2 focus-within:ring-indigo-500">
              <Search size={16} className="text-gray-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
              <input
                ref={searchRef}
                id="admin-global-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search orders, products, users"
                className="w-full bg-transparent text-sm text-gray-900 dark:text-slate-100 placeholder-gray-500 dark:placeholder-slate-400 focus:outline-none"
              />
              <kbd className="hidden sm:inline-block text-[11px] border border-gray-300 dark:border-slate-600 rounded px-1.5 py-0.5 text-gray-500 dark:text-slate-400 bg-white dark:bg-slate-900 shrink-0">
                Ctrl K
              </kbd>
            </div>

            {searchQuery.trim() && (
              <div
                role="region"
                aria-label="Admin search results"
                className="absolute left-0 right-0 top-12 z-30 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl shadow-lg overflow-hidden"
              >
                {searchResults.length === 0 ? (
                  <div className="px-4 py-3 text-xs text-gray-500 dark:text-slate-400">
                    No matching orders, products, or users found.
                  </div>
                ) : (
                  <ul className="divide-y divide-gray-100 dark:divide-slate-800">
                    {searchResults.map((res, idx) => (
                      <li key={idx}>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab(res.tab);
                            setSearchQuery('');
                          }}
                          className="w-full text-left px-4 py-2.5 text-xs hover:bg-indigo-50 dark:hover:bg-slate-800 flex items-center justify-between gap-2 transition"
                        >
                          <span className="font-medium text-gray-900 dark:text-white truncate">
                            {res.label}
                          </span>
                          <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 shrink-0">
                            {res.type}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Right Admin Controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-[10px] border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition focus-visible:outline-2 focus-visible:outline-indigo-500"
            >
              View storefront
            </Link>

            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="hidden lg:flex w-10 h-10 rounded-[10px] border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 items-center justify-center text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition focus-visible:outline-2 focus-visible:outline-indigo-500"
            >
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Low stock notifications"
                aria-expanded={notifOpen}
                className="w-10 h-10 rounded-[10px] border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition relative focus-visible:outline-2 focus-visible:outline-indigo-500"
              >
                <Bell size={18} aria-hidden="true" />
                {lowStockProducts.length > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-red-600 ring-2 ring-white dark:ring-slate-800"
                  />
                )}
              </button>

              {notifOpen && (
                <div
                  role="dialog"
                  aria-label="Notifications"
                  className="absolute right-0 top-12 z-30 w-64 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl shadow-lg p-3.5 space-y-2.5"
                >
                  <div className="text-xs font-semibold text-gray-900 dark:text-white">
                    Stock Alerts
                  </div>
                  <p className="text-xs text-gray-600 dark:text-slate-300">
                    {lowStockProducts.length} catalog products have an alert threshold &le; {LOW_STOCK_THRESHOLD} units.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('low-stock');
                      setNotifOpen(false);
                    }}
                    className="w-full py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
                  >
                    View Low Stock
                  </button>
                </div>
              )}
            </div>

            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                aria-label="Admin profile menu"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className="w-10 h-10 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-[13px] font-semibold flex items-center justify-center shrink-0 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
              >
                {adminInitials}
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  aria-label="Admin profile details"
                  className="absolute right-0 top-12 z-30 w-64 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl shadow-lg py-3 px-3.5 space-y-2.5"
                >
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="w-9 h-9 rounded-full bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center shrink-0"
                    >
                      {adminInitials}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {currentUser?.name || 'Admin'}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-slate-400 truncate">
                        {currentUser?.email || ''}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-0.5">
                    <span className="inline-flex px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                      {currentUser?.role === 'admin' ? 'Administrator' : currentUser?.role || 'User'}
                    </span>
                  </div>

                  <div className="border-t border-gray-100 dark:border-slate-800 pt-2">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                        navigate('/admin/login');
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition focus-visible:outline-2 focus-visible:outline-indigo-500"
                    >
                      <LogOut size={14} aria-hidden="true" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ── Main Content Area ─────────────────────────────────────────────── */}
        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:px-8 lg:py-6 space-y-5 max-w-[1440px] w-full mx-auto">
          {/* Page Title + Date-Range Segmented Control */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="text-[28px] leading-tight font-bold text-gray-900 dark:text-white tracking-tight">
                {activeNav.label}
              </h1>
              <p className="text-[13px] text-[#6B7280] dark:text-slate-400 mt-1">
                {activeTab === 'dashboard'
                  ? `Welcome back, Admin. Showing: ${activeRangeLabel}.`
                  : `Viewing ${activeNav.label.toLowerCase()} (${activeRangeLabel}).`}
              </p>
            </div>

            {(activeTab === 'dashboard' || activeTab === 'orders' || activeTab === 'analytics') && (
              <div className="flex items-center gap-2 flex-wrap">
                {/* Custom Date-Range Calendar Picker */}
                <div className="relative" ref={calendarRef}>
                  <button
                    type="button"
                    onClick={() => setCalendarOpen((prev) => !prev)}
                    aria-label="Custom date range"
                    aria-expanded={calendarOpen}
                    className={`inline-flex items-center gap-2 h-9 px-3 rounded-[10px] border text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                      dateRange === 'custom'
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200 font-semibold'
                        : 'border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Calendar size={14} className="text-indigo-600 dark:text-indigo-400 shrink-0" aria-hidden="true" />
                    <span>
                      {dateRange === 'custom' && customRange
                        ? `${formatDisplayDate(customRange.start)} – ${formatDisplayDate(customRange.end)}`
                        : 'Custom range'}
                    </span>
                  </button>

                  {calendarOpen && (
                    <form
                      onSubmit={handleApplyCustomRange}
                      noValidate
                      aria-label="Select custom date range"
                      className="absolute left-0 sm:left-auto sm:right-0 top-11 z-30 w-72 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl shadow-lg p-4 space-y-3"
                    >
                      <div className="text-xs font-semibold text-gray-900 dark:text-white">
                        Custom Date Range
                      </div>
                      <div className="grid grid-cols-1 gap-2.5">
                        <div>
                          <label
                            htmlFor="admin-date-start"
                            className="block text-[11px] font-medium text-gray-600 dark:text-slate-300 mb-1"
                          >
                            Start date
                          </label>
                          <input
                            id="admin-date-start"
                            type="date"
                            value={draftStart}
                            onChange={(e) => {
                              setDraftStart(e.target.value);
                              if (dateError) setDateError('');
                            }}
                            className="w-full h-9 px-2.5 text-xs rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="admin-date-end"
                            className="block text-[11px] font-medium text-gray-600 dark:text-slate-300 mb-1"
                          >
                            End date
                          </label>
                          <input
                            id="admin-date-end"
                            type="date"
                            value={draftEnd}
                            onChange={(e) => {
                              setDraftEnd(e.target.value);
                              if (dateError) setDateError('');
                            }}
                            className="w-full h-9 px-2.5 text-xs rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                      </div>

                      {dateError && (
                        <p role="alert" className="text-[11px] font-medium text-red-600 dark:text-red-400">
                          {dateError}
                        </p>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleResetDateRange}
                          className="h-8 px-3 rounded-lg border border-gray-300 dark:border-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 transition"
                        >
                          Clear / Reset
                        </button>
                        <button
                          type="submit"
                          className="h-8 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
                        >
                          Apply
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                {/* Quick Presets */}
                <div
                  role="group"
                  aria-label="Date range filter"
                  className="inline-flex bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-[10px] p-0.5 gap-0.5"
                >
                  {DATE_RANGES.map((r) => {
                    const active = dateRange === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => handleSelectPreset(r.id)}
                        aria-pressed={active}
                        className={`px-3 py-1.5 rounded-[7px] text-xs font-medium min-h-[32px] transition focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                          active
                            ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-800 dark:text-indigo-200 font-semibold'
                            : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                        }`}
                      >
                        {r.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ── TAB 1: DASHBOARD OVERVIEW ───────────────────────────────────── */}
          {activeTab === 'dashboard' && (
            <div className="space-y-5">
              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {/* 1. Total Orders */}
                <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-[14px] p-4 sm:p-5 flex flex-col justify-between">
                  <div className="text-[13px] font-medium text-[#6B7280] dark:text-slate-400">
                    Total orders
                  </div>
                  <div className="text-[30px] leading-tight font-bold text-gray-900 dark:text-white my-2">
                    {metrics.totalOrders}
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap text-xs">
                    <span className="px-2 py-0.5 rounded-full font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                      {metrics.deliveredCount} delivered
                    </span>
                    <span className="px-2 py-0.5 rounded-full font-semibold bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300">
                      {metrics.processingCount} processing
                    </span>
                    <span className="px-2 py-0.5 rounded-full font-semibold bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300">
                      {metrics.cancelledCount} cancelled
                    </span>
                  </div>
                </div>

                {/* 2. Total Revenue */}
                <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-[14px] p-4 sm:p-5 flex flex-col justify-between">
                  <div className="text-[13px] font-medium text-[#6B7280] dark:text-slate-400">
                    Total revenue
                  </div>
                  <div className="text-[30px] leading-tight font-bold text-gray-900 dark:text-white my-2">
                    {formatINR(metrics.totalRevenue)}
                  </div>
                  <div className="text-[12.5px] text-[#6B7280] dark:text-slate-400">
                    {metrics.totalOrders === 0
                      ? 'No orders in selected range'
                      : `Excludes ${metrics.cancelledCount} cancelled`}
                  </div>
                </div>

                {/* 3. Total Products */}
                <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-[14px] p-4 sm:p-5 flex flex-col justify-between">
                  <div className="text-[13px] font-medium text-[#6B7280] dark:text-slate-400">
                    Total products
                  </div>
                  <div className="text-[30px] leading-tight font-bold text-gray-900 dark:text-white my-2">
                    {products.length}
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('products')}
                      className="text-[13px] font-semibold text-indigo-700 dark:text-indigo-400 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
                    >
                      View catalog
                    </button>
                  </div>
                </div>

                {/* 4. Low Stock (Visually Distinct Warning Card) */}
                <div className="bg-[#FFFBFA] dark:bg-red-950/20 border border-red-300 dark:border-red-900/70 rounded-[14px] p-4 sm:p-5 flex flex-col justify-between">
                  <div className="text-[13px] font-medium text-red-800 dark:text-red-300">
                    Low stock
                  </div>
                  <div className="text-[30px] leading-tight font-bold text-red-700 dark:text-red-400 my-2">
                    {lowStockProducts.length}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300">
                      {lowStockPercent}% of catalog
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('low-stock')}
                      className="text-[13px] font-semibold text-indigo-700 dark:text-indigo-400 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
                    >
                      View low stock
                    </button>
                  </div>
                </div>
              </div>

              {/* Content Grid: Left (Sales Overview + Recent Orders), Right (Low Stock Products spanning both rows) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* Left Column */}
                <div className="lg:col-span-7 flex flex-col gap-5">
                  <SalesOverviewChart
                    orders={filteredOrders}
                    rangeLabel={activeRangeLabel}
                    rangeDays={activeRangeDays}
                  />

                  {/* Recent Orders Panel (Single Panel) */}
                  <section
                    aria-labelledby="recent-orders-heading"
                    className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5"
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h2
                        id="recent-orders-heading"
                        className="text-base font-semibold text-gray-900 dark:text-white"
                      >
                        Recent orders
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('orders')}
                        className="text-[13px] font-semibold text-indigo-700 dark:text-indigo-400 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
                      >
                        View all
                      </button>
                    </div>

                    {filteredOrders.length === 0 ? (
                      <div className="py-8 text-center text-[13px] text-[#6B7280] dark:text-slate-400 border border-dashed border-gray-200 dark:border-slate-800 rounded-xl">
                        No orders found in the selected date range.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-[13.5px]">
                          <thead>
                            <tr className="border-b border-gray-200 dark:border-slate-800 text-xs font-semibold text-[#6B7280] dark:text-slate-400">
                              <th className="py-2 pr-3">Order</th>
                              <th className="py-2 pr-3">Item</th>
                              <th className="py-2 pr-3">Status</th>
                              <th className="py-2 text-right">Amount</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                            {filteredOrders.slice(0, 4).map((order) => {
                              const firstItem = order.items?.[0]?.name || 'Order items';
                              const extraCount = (order.items?.length || 0) - 1;
                              return (
                                <tr key={order.id}>
                                  <td className="py-3 pr-3 font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                                    {order.orderNumber}
                                  </td>
                                  <td className="py-3 pr-3 text-gray-700 dark:text-slate-200">
                                    {firstItem}
                                    {extraCount > 0 && (
                                      <span className="text-xs text-[#6B7280] dark:text-slate-400">
                                        {' '}
                                        +{extraCount} more
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-3 pr-3 whitespace-nowrap">
                                    <span
                                      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                        STATUS_BADGE_MAP[order.status] ||
                                        'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300'
                                      }`}
                                    >
                                      {order.status}
                                    </span>
                                  </td>
                                  <td className="py-3 text-right font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                                    {formatINR(order.total)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                </div>

                {/* Right Column: Low Stock Products */}
                <section
                  aria-labelledby="low-stock-heading"
                  className="lg:col-span-5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <h2
                          id="low-stock-heading"
                          className="text-base font-semibold text-gray-900 dark:text-white"
                        >
                          Low stock products
                        </h2>
                        <p className="text-[13px] text-[#6B7280] dark:text-slate-400 mt-0.5">
                          Showing {Math.min(4, lowStockProducts.length)} of {lowStockProducts.length} · Alert threshold &le; {LOW_STOCK_THRESHOLD} units
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('low-stock')}
                        className="text-[13px] font-semibold text-indigo-700 dark:text-indigo-400 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded shrink-0"
                      >
                        View all
                      </button>
                    </div>

                    {lowStockProducts.length === 0 ? (
                      <p className="text-[13px] text-[#6B7280] dark:text-slate-400 py-8 text-center">
                        All products are above the low-stock alert threshold.
                      </p>
                    ) : (
                      <ul className="divide-y divide-gray-100 dark:divide-slate-800">
                        {lowStockProducts.slice(0, 4).map((prod) => {
                          const urgency = getUrgencyLevel(prod);
                          const fillPct = Math.min(100, Math.max(12, Math.round((prod.stock / 25) * 100)));
                          return (
                            <li key={prod.id} className="py-3.5 flex items-center gap-3">
                              <img
                                src={prod.thumbnail}
                                alt={prod.name}
                                className="w-10 h-10 rounded-[10px] object-contain bg-gray-100 dark:bg-slate-800 p-1 shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="text-[13.5px] font-semibold text-gray-900 dark:text-white truncate">
                                  {prod.name}
                                </div>
                                <div className="text-xs text-[#6B7280] dark:text-slate-400 mt-0.5">
                                  Stock: {prod.stock} units
                                </div>
                                <div className="h-1.5 rounded-full bg-gray-200 dark:bg-slate-800 mt-1.5 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${urgency.barClass}`}
                                    style={{ width: `${fillPct}%` }}
                                  />
                                </div>
                              </div>
                              <span
                                className={`px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 ${urgency.badgeClass}`}
                              >
                                Alert &le; {prod.adminLowStockAlert}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>

                  <p className="text-xs text-[#6B7280] dark:text-slate-400 pt-3 mt-2 border-t border-gray-100 dark:border-slate-800">
                    Rule: catalog items with stock &le; {LOW_STOCK_THRESHOLD} or alert threshold &le; {LOW_STOCK_THRESHOLD}.
                  </p>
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
                      <th className="py-3 px-4 font-semibold">Alert Threshold</th>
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
                        <td className="py-3 px-4 text-[#6B7280] dark:text-slate-400">
                          &le; {p.adminLowStockAlert}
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
                    <div className="text-xs text-[#6B7280] dark:text-slate-400">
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
                <div className="p-10 text-center text-sm text-[#6B7280] dark:text-slate-400">
                  No orders match the selected date range.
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
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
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
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                              u.role === 'admin'
                                ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300'
                                : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300'
                            }`}
                          >
                            {u.role || 'customer'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-[#6B7280] dark:text-slate-400">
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
                <div className="p-10 text-center text-sm text-[#6B7280] dark:text-slate-400">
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
                        const urgency = getUrgencyLevel(p);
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
                            <td className="py-3 px-4 font-medium text-gray-800 dark:text-slate-200">
                              {p.stock} units
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${urgency.badgeClass}`}
                              >
                                Alert &le; {p.adminLowStockAlert}
                              </span>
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
                  <div className="text-[13px] font-medium text-[#6B7280] dark:text-slate-400">
                    Delivered orders
                  </div>
                  <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                    {metrics.deliveredCount}
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4">
                  <div className="text-[13px] font-medium text-[#6B7280] dark:text-slate-400">
                    Processing orders
                  </div>
                  <div className="text-2xl font-bold text-indigo-700 dark:text-indigo-400 mt-1">
                    {metrics.processingCount}
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4">
                  <div className="text-[13px] font-medium text-[#6B7280] dark:text-slate-400">
                    Cancelled orders
                  </div>
                  <div className="text-2xl font-bold text-red-700 dark:text-red-400 mt-1">
                    {metrics.cancelledCount}
                  </div>
                </div>
              </div>
              <SalesOverviewChart
                orders={filteredOrders}
                rangeLabel={activeRangeLabel}
                rangeDays={activeRangeDays}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
