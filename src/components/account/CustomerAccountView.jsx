import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  ClipboardList,
  MapPin,
  Heart,
  CreditCard,
  ShieldCheck,
  Bell,
  Edit3,
  ShoppingBag,
  ArrowRight,
  RotateCcw,
  Truck,
  Tag,
  PackageOpen,
  Info,
  Phone,
  Calendar,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrencyINR, formatAccountDate, formatRelativeDate } from '../../utils/accountHelpers';
import AccountLayout from './AccountLayout';
import { ProfileEditCard, SecurityCard, NotificationsCard } from './AccountProfilePanels';

const IN_PROGRESS_STATUSES = new Set([
  'processing',
  'confirmed',
  'packed',
  'shipped',
  'out for delivery',
]);

function getOrderBadgeClass(status) {
  const s = String(status || '').trim().toLowerCase();
  if (s === 'delivered') {
    return 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/60';
  }
  if (s === 'cancelled' || s === 'canceled') {
    return 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-red-200 dark:border-red-900/60';
  }
  return 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900/60';
}

export default function CustomerAccountView({ user }) {
  const {
    orders,
    cart,
    cartCount,
    addToCart,
    wishlist,
    addresses,
    logout,
    products,
    getProductById,
  } = useStore();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState('overview');

  const navItems = useMemo(
    () => [
      { id: 'overview', label: 'Overview', icon: LayoutGrid },
      { id: 'orders', label: 'Orders', icon: ClipboardList, badge: orders.length },
      { id: 'addresses', label: 'Addresses', icon: MapPin, badge: addresses.length },
      { id: 'wishlist', label: 'Wishlist', icon: Heart, badge: wishlist.length },
      { id: 'payments', label: 'Payment Methods', icon: CreditCard },
      { id: 'profile', label: 'Profile & Security', icon: ShieldCheck },
      { id: 'notifications', label: 'Notifications', icon: Bell },
    ],
    [orders.length, addresses.length, wishlist.length]
  );

  // Statistics computed from actual StoreContext data
  const ordersInProgress = useMemo(
    () => orders.filter((o) => IN_PROGRESS_STATUSES.has(String(o.status || '').toLowerCase())).length,
    [orders]
  );

  const totalSpent = useMemo(
    () =>
      orders
        .filter((o) => String(o.status || '').toLowerCase() !== 'cancelled')
        .reduce((sum, o) => sum + (Number(o.total) || 0), 0),
    [orders]
  );

  const wishlistProducts = useMemo(
    () => wishlist.map((id) => getProductById(id)).filter(Boolean),
    [wishlist, getProductById]
  );

  const wishlistOnSaleCount = useMemo(
    () => wishlistProducts.filter((p) => p.originalPrice && p.originalPrice > p.price).length,
    [wishlistProducts]
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const prod = getProductById(item.productId);
        return sum + (prod ? prod.price * item.quantity : 0);
      }, 0),
    [cart, getProductById]
  );

  const defaultAddress = useMemo(
    () => addresses.find((a) => a.isDefault) || addresses[0] || null,
    [addresses]
  );

  const recentOrders = useMemo(() => orders.slice(0, 3), [orders]);

  const continueShoppingProducts = useMemo(() => {
    if (wishlistProducts.length >= 4) return wishlistProducts.slice(0, 4);
    const featured = products.filter((p) => p.featured && p.isAvailable !== false);
    const merged = [...wishlistProducts];
    for (const p of featured) {
      if (merged.length >= 4) break;
      if (!merged.some((m) => m.id === p.id)) merged.push(p);
    }
    return merged;
  }, [wishlistProducts, products]);

  const handleReorder = (order) => {
    if (!order?.items?.length) return;
    for (const item of order.items) {
      const product = getProductById(item.productId);
      const maxStock = product?.stock ?? Infinity;
      if (maxStock > 0) {
        addToCart(item.productId, item.quantity || 1, maxStock, {
          selectedColor: item.selectedColor,
          selectedStorage: item.selectedStorage,
        });
      }
    }
    navigate('/cart');
  };

  const renderOrderCard = (order) => {
    const firstItem = order.items?.[0];
    const itemCount = order.items?.reduce((sum, i) => sum + (i.quantity || 1), 0) || 0;
    const isCancelled = String(order.status || '').toLowerCase() === 'cancelled';

    return (
      <div
        key={order.id}
        className="p-4 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50/60 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          {firstItem?.image ? (
            <img
              src={firstItem.image}
              alt={firstItem.name || 'Ordered product'}
              className="w-14 h-14 rounded-xl object-contain bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 p-1 shrink-0"
            />
          ) : (
            <div className="w-14 h-14 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <ShoppingBag size={20} aria-hidden="true" />
            </div>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-bold text-gray-900 dark:text-white">
                {order.orderNumber}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${getOrderBadgeClass(
                  order.status
                )}`}
              >
                {order.status}
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5 truncate">
              {firstItem?.name || 'Order items'}
              {itemCount > 1 ? ` + ${itemCount - 1} more` : ''}
            </p>
            <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-0.5">
              {formatAccountDate(order.date)} &middot;{' '}
              <span className="font-semibold text-gray-700 dark:text-slate-200">
                {formatCurrencyINR(order.total)}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <Link
            to={`/orders?order=${encodeURIComponent(order.id)}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-gray-700 dark:text-slate-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition focus-visible:outline-2 focus-visible:outline-indigo-500"
          >
            <Truck size={14} aria-hidden="true" />
            Track Order
          </Link>
          {!isCancelled && order.items?.length > 0 && (
            <button
              type="button"
              onClick={() => handleReorder(order)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-indigo-500"
            >
              <RotateCcw size={13} aria-hidden="true" />
              Reorder
            </button>
          )}
        </div>
      </div>
    );
  };

  const headerContent = (
    <section
      aria-labelledby="customer-account-heading"
      className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="w-16 h-16 rounded-full object-cover border-2 border-indigo-100 dark:border-indigo-900 shrink-0 bg-indigo-50"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-indigo-600 text-white text-xl font-bold flex items-center justify-center shrink-0">
              {user.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
          )}

          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1
                id="customer-account-heading"
                className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white truncate"
              >
                {user.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                Customer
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
                  Member since {formatAccountDate(user.joinedDate)} ({formatRelativeDate(user.joinedDate)})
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
      breadcrumbLabel="My Account"
      headerContent={headerContent}
      navItems={navItems}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      onLogout={logout}
    >
      {activeSection === 'overview' && (
        <div className="space-y-6">
          {/* A. Useful Customer Statistics */}
          <section aria-label="Account statistics" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
              <p className="text-xs font-medium text-gray-500 dark:text-slate-400">
                Orders in Progress
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {ordersInProgress}
              </p>
              <Link
                to="/orders?status=processing"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline mt-2"
              >
                Track active orders
                <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
              <p className="text-xs font-medium text-gray-500 dark:text-slate-400">
                Total Amount Spent
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {formatCurrencyINR(totalSpent)}
              </p>
              <p className="text-xs text-gray-400 dark:text-slate-500 mt-2">
                Across {orders.filter((o) => String(o.status || '').toLowerCase() !== 'cancelled').length} non-cancelled orders
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
              <p className="text-xs font-medium text-gray-500 dark:text-slate-400">
                Wishlist Items on Sale
              </p>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {wishlistOnSaleCount}
                </p>
                {wishlistOnSaleCount > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                    <Tag size={11} aria-hidden="true" />
                    Save now
                  </span>
                )}
              </div>
              <Link
                to="/wishlist"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline mt-2"
              >
                View wishlist
                <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>
          </section>

          {/* B. Recent Orders */}
          <section className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">
                  Recent Orders
                </h2>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  Latest order activity and quick tracking
                </p>
              </div>
              {orders.length > 0 && (
                <Link
                  to="/orders"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  View All
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              )}
            </div>

            {recentOrders.length === 0 ? (
              <div className="py-10 text-center space-y-3 border border-dashed border-gray-200 dark:border-slate-800 rounded-xl">
                <PackageOpen size={32} className="mx-auto text-gray-400 dark:text-slate-500" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    No orders yet
                  </p>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                    Start shopping to see your orders and tracking timeline here.
                  </p>
                </div>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
                >
                  Start shopping
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">{recentOrders.map(renderOrderCard)}</div>
            )}
          </section>

          {/* C. Contextual Account Cards */}
          <section aria-label="Account summaries" className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Cart Card */}
            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                    Shopping Cart
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                    {cartCount === 0
                      ? 'Your cart is currently empty.'
                      : `${cartCount} item${cartCount === 1 ? '' : 's'} ready for checkout`}
                  </p>
                </div>
                <span className="text-base font-bold text-gray-900 dark:text-white">
                  {formatCurrencyINR(cartSubtotal)}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                {cartCount > 0 ? (
                  <>
                    <Link
                      to="/checkout"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
                    >
                      Checkout
                      <ArrowRight size={13} aria-hidden="true" />
                    </Link>
                    <Link
                      to="/cart"
                      className="inline-flex items-center px-3.5 py-2 rounded-xl border border-gray-300 dark:border-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 transition"
                    >
                      View Cart
                    </Link>
                  </>
                ) : (
                  <Link
                    to="/products"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Browse products
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>

            {/* Default Address Card */}
            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                    Default Shipping Address
                  </h3>
                  {defaultAddress && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                      Default
                    </span>
                  )}
                </div>
                {defaultAddress ? (
                  <div className="text-xs text-gray-600 dark:text-slate-300 mt-1.5 space-y-0.5">
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {defaultAddress.fullName}
                    </p>
                    <p>
                      {defaultAddress.address}, {defaultAddress.city}, {defaultAddress.state} –{' '}
                      {defaultAddress.postalCode}
                    </p>
                    {defaultAddress.phone && (
                      <p className="text-gray-500 dark:text-slate-400">{defaultAddress.phone}</p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-1.5">
                    No shipping address saved yet.
                  </p>
                )}
              </div>
              <Link
                to="/account?tab=addresses"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline w-fit"
              >
                Manage Addresses
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>

            {/* Wishlist Preview Card */}
            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                    Wishlist ({wishlistProducts.length})
                  </h3>
                  <Link
                    to="/wishlist"
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Open Wishlist
                  </Link>
                </div>
                {wishlistProducts.length > 0 ? (
                  <div className="mt-3 space-y-2">
                    {wishlistProducts.slice(0, 2).map((p) => (
                      <Link
                        key={p.id}
                        to={`/products/${p.slug}`}
                        className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800/70 transition"
                      >
                        <img
                          src={p.thumbnail}
                          alt={p.name}
                          className="w-10 h-10 rounded-lg object-contain bg-gray-50 dark:bg-slate-800 p-1 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                            {p.name}
                          </p>
                          <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
                            {formatCurrencyINR(p.price)}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-1.5">
                    Save favorite products to track prices and buy later.
                  </p>
                )}
              </div>
            </div>

            {/* Orders Summary Card */}
            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                  Order Status Overview
                </h3>
                {orders[0] ? (
                  <div className="mt-2 space-y-1">
                    <p className="text-xs text-gray-500 dark:text-slate-400">
                      Most recent order:{' '}
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {orders[0].orderNumber}
                      </span>
                    </p>
                    <p className="text-xs text-gray-600 dark:text-slate-300">
                      Status: <strong>{orders[0].status}</strong> &middot;{' '}
                      {formatCurrencyINR(orders[0].total)}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-1.5">
                    You have not placed any orders yet.
                  </p>
                )}
              </div>
              <Link
                to="/orders"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline w-fit"
              >
                View All Orders
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </section>

          {/* D. Continue Shopping */}
          {continueShoppingProducts.length > 0 && (
            <section className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-gray-900 dark:text-white">
                    Continue Shopping
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-slate-400">
                    Recommended from your wishlist and featured catalog
                  </p>
                </div>
                <Link
                  to="/products"
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Browse All
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {continueShoppingProducts.map((p) => (
                  <Link
                    key={p.id}
                    to={`/products/${p.slug}`}
                    className="p-3 rounded-xl border border-gray-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 transition flex flex-col gap-2 bg-gray-50/50 dark:bg-slate-800/30"
                  >
                    <img
                      src={p.thumbnail}
                      alt={p.name}
                      className="w-full h-24 object-contain rounded-lg bg-white dark:bg-slate-900 p-2"
                    />
                    <p className="text-xs font-semibold text-gray-900 dark:text-white line-clamp-1">
                      {p.name}
                    </p>
                    <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {formatCurrencyINR(p.price)}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {activeSection === 'orders' && (
        <section className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Your Orders ({orders.length})
              </h2>
              <p className="text-xs text-gray-500 dark:text-slate-400">
                Track delivery milestones or reorder past purchases
              </p>
            </div>
            <Link
              to="/orders"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
            >
              Full Order History
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
          {orders.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                No orders yet — Start shopping
              </p>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
              >
                Explore Products
              </Link>
            </div>
          ) : (
            <div className="space-y-3">{orders.map(renderOrderCard)}</div>
          )}
        </section>
      )}

      {activeSection === 'addresses' && (
        <section className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Saved Addresses ({addresses.length})
              </h2>
              <p className="text-xs text-gray-500 dark:text-slate-400">
                Manage delivery addresses synced with checkout
              </p>
            </div>
            <Link
              to="/account?tab=addresses"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
            >
              Manage Addresses
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="p-4 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/40 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {addr.fullName}
                  </span>
                  {addr.isDefault && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-600 dark:text-slate-300">
                  {addr.address}, {addr.city}, {addr.state} – {addr.postalCode}
                </p>
                {addr.phone && (
                  <p className="text-xs text-gray-500 dark:text-slate-400">{addr.phone}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {activeSection === 'wishlist' && (
        <section className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Wishlist ({wishlistProducts.length})
              </h2>
              <p className="text-xs text-gray-500 dark:text-slate-400">
                Items you have saved for later
              </p>
            </div>
            <Link
              to="/wishlist"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
            >
              Open Full Wishlist
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
          {wishlistProducts.length === 0 ? (
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Your wishlist is empty. Tap the heart icon on any product to save it.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {wishlistProducts.map((p) => (
                <Link
                  key={p.id}
                  to={`/products/${p.slug}`}
                  className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 transition"
                >
                  <img
                    src={p.thumbnail}
                    alt={p.name}
                    className="w-14 h-14 object-contain rounded-lg bg-gray-50 dark:bg-slate-800 p-1 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {p.name}
                    </p>
                    <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
                      {formatCurrencyINR(p.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {activeSection === 'payments' && (
        <section className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <CreditCard size={18} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Payment Methods
              </h2>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                Saved cards and UPI instruments are not persisted in standalone mock mode.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 flex items-start gap-3 text-xs text-indigo-900 dark:text-indigo-200">
            <Info size={16} aria-hidden="true" className="shrink-0 mt-0.5" />
            <span>
              For security, Shopora never stores card numbers, CVVs, or payment credentials in browser <code>localStorage</code>. You can choose a mock payment method directly during Checkout.
            </span>
          </div>

          {cartCount > 0 && (
            <Link
              to="/checkout"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition w-fit"
            >
              Proceed to Checkout
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          )}
        </section>
      )}

      {activeSection === 'profile' && (
        <div className="space-y-6">
          <ProfileEditCard user={user} onCancel={() => setActiveSection('overview')} />
          <SecurityCard user={user} />
        </div>
      )}

      {activeSection === 'notifications' && <NotificationsCard />}
    </AccountLayout>
  );
}
