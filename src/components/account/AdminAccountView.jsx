import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutGrid,
  User,
  ShieldCheck,
  Monitor,
  History,
  Edit3,
  ArrowRight,
  AlertTriangle,
  ClipboardList,
  IndianRupee,
  ChevronDown,
  ChevronUp,
  Info,
  Calendar,
  Phone,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrencyINR, formatAccountDate, formatRelativeDate } from '../../utils/accountHelpers';
import AccountLayout from './AccountLayout';
import { ProfileEditCard, SecurityCard } from './AccountProfilePanels';

function isSameLocalDay(dateInput, refDate) {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return false;
  return (
    d.getFullYear() === refDate.getFullYear() &&
    d.getMonth() === refDate.getMonth() &&
    d.getDate() === refDate.getDate()
  );
}

export default function AdminAccountView({ user }) {
  const {
    orders,
    cart,
    cartCount,
    wishlistCount,
    activityLog,
    logout,
    products,
    getProductById,
  } = useStore();

  const [activeSection, setActiveSection] = useState('overview');
  const [shoppingOpen, setShoppingOpen] = useState(false);

  const navItems = useMemo(
    () => [
      { id: 'overview', label: 'Overview', icon: LayoutGrid },
      { id: 'profile', label: 'Profile', icon: User },
      { id: 'security', label: 'Security', icon: ShieldCheck },
      { id: 'sessions', label: 'Active Sessions', icon: Monitor },
      { id: 'activity', label: 'Activity Log', icon: History, badge: activityLog.length },
    ],
    [activityLog.length]
  );

  const today = useMemo(() => new Date(), []);

  const todaysOrders = useMemo(
    () => orders.filter((o) => isSameLocalDay(o.date, today)),
    [orders, today]
  );

  const todaysRevenue = useMemo(
    () =>
      todaysOrders
        .filter((o) => String(o.status || '').toLowerCase() !== 'cancelled')
        .reduce((sum, o) => sum + (Number(o.total) || 0), 0),
    [todaysOrders]
  );

  const lowStockCount = useMemo(
    () => products.filter((p) => p.stock <= 5 || p.adminLowStockAlert <= 5).length,
    [products]
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const prod = getProductById(item.productId);
        return sum + (prod ? prod.price * item.quantity : 0);
      }, 0),
    [cart, getProductById]
  );

  const headerContent = (
    <section
      aria-labelledby="admin-account-heading"
      className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="w-16 h-16 rounded-full object-cover border-2 border-indigo-200 dark:border-indigo-900 shrink-0 bg-indigo-50"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-indigo-600 text-white text-xl font-bold flex items-center justify-center shrink-0">
              {user.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
          )}

          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1
                id="admin-account-heading"
                className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white truncate"
              >
                {user.name}
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                <ShieldCheck size={12} aria-hidden="true" />
                Administrator
              </span>
            </div>
            <p className="text-sm text-gray-500 dark:text-slate-400 truncate">
              {user.email}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-slate-400 pt-0.5">
              {user.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone size={12} aria-hidden="true" />
                  {user.phone}
                </span>
              )}
              {user.joinedDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={12} aria-hidden="true" />
                  Admin since {formatAccountDate(user.joinedDate)} ({formatRelativeDate(user.joinedDate)})
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveSection('profile')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-gray-700 dark:text-slate-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition focus-visible:outline-2 focus-visible:outline-indigo-500"
          >
            <Edit3 size={15} aria-hidden="true" />
            Edit Profile
          </button>
        </div>
      </div>
    </section>
  );

  return (
    <AccountLayout
      breadcrumbLabel="Admin Account"
      headerContent={headerContent}
      navItems={navItems}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      onLogout={logout}
    >
      {activeSection === 'overview' && (
        <div className="space-y-6">
          {/* Prominent Admin Console Hero */}
          <section className="rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-indigo-800 text-white p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-semibold">
                <ShieldCheck size={13} aria-hidden="true" />
                Store Operations Launchpad
              </span>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                Shopora Admin Console
              </h2>
              <p className="text-xs sm:text-sm text-indigo-100 leading-relaxed">
                Monitor sales analytics, inspect orders, review low-stock alerts, and manage your store catalog from the central dashboard.
              </p>
            </div>
            <Link
              to="/admin"
              className="inline-flex items-center justify-center gap-2 bg-white text-indigo-700 hover:bg-indigo-50 text-sm font-bold px-5 py-3 rounded-xl shadow-sm transition shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Open Admin Console
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </section>

          {/* Admin Quick Statistics */}
          <section aria-label="Admin quick statistics" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              to="/admin?tab=orders"
              className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:border-indigo-300 dark:hover:border-indigo-700 transition group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-500 dark:text-slate-400">
                  Today&apos;s Orders
                </span>
                <ClipboardList size={16} className="text-indigo-500" aria-hidden="true" />
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1.5">
                {todaysOrders.length}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 group-hover:underline mt-2">
                Open Orders ({orders.length} total)
                <ArrowRight size={12} aria-hidden="true" />
              </span>
            </Link>

            <Link
              to="/admin?tab=analytics"
              className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:border-indigo-300 dark:hover:border-indigo-700 transition group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-500 dark:text-slate-400">
                  Today&apos;s Revenue
                </span>
                <IndianRupee size={16} className="text-emerald-500" aria-hidden="true" />
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1.5">
                {formatCurrencyINR(todaysRevenue)}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 group-hover:underline mt-2">
                View Analytics
                <ArrowRight size={12} aria-hidden="true" />
              </span>
            </Link>

            <Link
              to="/admin?tab=low-stock"
              className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:border-indigo-300 dark:hover:border-indigo-700 transition group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-500 dark:text-slate-400">
                  Low-Stock Products
                </span>
                <AlertTriangle size={16} className="text-amber-500" aria-hidden="true" />
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1.5">
                {lowStockCount}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 group-hover:underline mt-2">
                Inspect Low Stock
                <ArrowRight size={12} aria-hidden="true" />
              </span>
            </Link>
          </section>

          {/* Collapsible My Shopping Section */}
          <section className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
            <button
              type="button"
              onClick={() => setShoppingOpen((prev) => !prev)}
              aria-expanded={shoppingOpen}
              className="w-full px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-gray-50 dark:hover:bg-slate-800/50 transition focus-visible:outline-2 focus-visible:outline-indigo-500"
            >
              <div className="flex items-center gap-3">
                <ShoppingBag size={18} className="text-gray-500 dark:text-slate-400" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-bold text-gray-900 dark:text-white">
                    My Shopping
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-slate-400">
                    Personal storefront cart and wishlist shortcuts
                  </p>
                </div>
              </div>
              {shoppingOpen ? (
                <ChevronUp size={18} className="text-gray-500" aria-hidden="true" />
              ) : (
                <ChevronDown size={18} className="text-gray-500" aria-hidden="true" />
              )}
            </button>

            {shoppingOpen && (
              <div className="px-6 pb-5 pt-2 border-t border-gray-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/60">
                  <p className="text-xs text-gray-500 dark:text-slate-400">Cart</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">
                    {cartCount} items ({formatCurrencyINR(cartSubtotal)})
                  </p>
                  <Link to="/cart" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline mt-1.5 inline-block">
                    View Cart
                  </Link>
                </div>
                <div className="p-4 rounded-xl bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/60">
                  <p className="text-xs text-gray-500 dark:text-slate-400">Wishlist</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">
                    {wishlistCount} saved items
                  </p>
                  <Link to="/wishlist" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline mt-1.5 inline-block">
                    Open Wishlist
                  </Link>
                </div>
                <div className="p-4 rounded-xl bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/60">
                  <p className="text-xs text-gray-500 dark:text-slate-400">Addresses</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">
                    Storefront address book
                  </p>
                  <Link to="/account?tab=addresses" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline mt-1.5 inline-block">
                    Manage Addresses
                  </Link>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {activeSection === 'profile' && (
        <ProfileEditCard user={user} onCancel={() => setActiveSection('overview')} />
      )}

      {activeSection === 'security' && <SecurityCard user={user} />}

      {activeSection === 'sessions' && (
        <section className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Monitor size={18} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Active Sessions
              </h2>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                Current browser session status
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-800/40 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                This Browser (Local Mock Session)
              </p>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                Signed in as {user.email} &middot; Role: Administrator
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 shrink-0">
              Active
            </span>
          </div>

          <div className="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 flex items-start gap-3 text-xs text-indigo-900 dark:text-indigo-200">
            <Info size={16} aria-hidden="true" className="shrink-0 mt-0.5" />
            <span>
              Multi-device session tracking and remote session revocation are not available in standalone mock mode and require backend JWT/session storage.
            </span>
          </div>
        </section>
      )}

      {activeSection === 'activity' && (
        <section className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <History size={18} aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Local Mock Activity Log
                </h2>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                  Locally recorded browser actions only (not a server-side security audit log).
                </p>
              </div>
            </div>
          </div>

          {activityLog.length === 0 ? (
            <p className="text-xs text-gray-500 dark:text-slate-400 py-4">
              No local activity recorded yet in this browser.
            </p>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-slate-800">
              {activityLog.map((entry) => (
                <div key={entry.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {entry.action}
                    </p>
                    {entry.detail && (
                      <p className="text-xs text-gray-500 dark:text-slate-400 truncate">
                        {entry.detail}
                      </p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-medium text-gray-600 dark:text-slate-300">
                      {formatRelativeDate(entry.timestamp)}
                    </p>
                    <p className="text-[11px] text-gray-400 dark:text-slate-500">
                      {formatAccountDate(entry.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </AccountLayout>
  );
}
