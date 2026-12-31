import React, { useMemo, useState } from 'react';
import { Search, Eye, X, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../utils/pricing';
import { ToastBanner, ORDER_STATUS_BADGE_MAP } from './AdminSharedUI';

export default function AdminUsersSection() {
  const { allUsers, orders, addresses, toggleUserStatus } = useStore();

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [viewingUser, setViewingUser] = useState(null);
  const [notice, setNotice] = useState(null);

  const enrichedUsers = useMemo(() => {
    return allUsers.map((u) => {
      // Match mock/local orders to user by shippingAddress fullName or primary customer user
      const userOrders = orders.filter((o) => {
        if (o.userId && o.userId === u.id) return true;
        if (u.role === 'customer' && o.shippingAddress?.fullName?.toLowerCase() === u.name?.toLowerCase()) {
          return true;
        }
        return false;
      });
      return {
        ...u,
        orderCount: userOrders.length,
        userOrders,
      };
    });
  }, [allUsers, orders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedUsers.filter((u) => {
      if (
        q &&
        !String(u.name || '').toLowerCase().includes(q) &&
        !String(u.email || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      if (roleFilter !== 'all' && (u.role || 'customer') !== roleFilter) return false;
      return true;
    });
  }, [enrichedUsers, query, roleFilter]);

  const handleToggleStatus = async (u) => {
    const res = await toggleUserStatus(u.id);
    if (!res.ok) {
      setNotice({ type: 'error', text: res.error });
      return;
    }
    setNotice({
      type: 'success',
      text: `${u.email} is now ${res.status}.`,
    });
  };

  return (
    <div className="space-y-4">
      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      {/* Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search size={15} className="absolute left-3 top-2.5 text-gray-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name or email..."
            aria-label="Search users"
            className="w-full h-9 pl-9 pr-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          aria-label="Filter by role"
          className="h-9 px-2.5 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200"
        >
          <option value="all">All Roles</option>
          <option value="customer">Customer</option>
          <option value="admin">Administrator</option>
        </select>
      </div>

      {/* Users Table */}
      <section
        aria-label="Users management"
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
                <th className="py-3 px-4 font-semibold">Orders</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {filtered.map((u) => {
                const isActive = u.status !== 'disabled';
                return (
                  <tr key={u.id} className="hover:bg-gray-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-semibold text-gray-900 dark:text-white">
                      {u.name}
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-slate-300">
                      {u.email}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                          u.role === 'admin'
                            ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300'
                            : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300'
                        }`}
                      >
                        {u.role === 'admin' && <ShieldCheck size={12} aria-hidden="true" />}
                        {u.role || 'customer'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500 dark:text-slate-400">
                      {u.joinedDate || '—'}
                    </td>
                    <td className="py-3 px-4 text-gray-700 dark:text-slate-200 font-medium">
                      {u.orderCount}
                    </td>
                    <td className="py-3 px-4">
                      {u.role === 'admin' ? (
                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                          Active
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(u)}
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            isActive
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                              : 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                          }`}
                        >
                          {isActive ? 'Active' : 'Disabled'}
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setViewingUser(u)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800"
                      >
                        <Eye size={14} aria-hidden="true" />
                        Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* User Details Modal (Never exposes password hashes/salts/credentials) */}
      {viewingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-detail-title"
        >
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-xl p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <h3 id="user-detail-title" className="text-base font-bold text-gray-900 dark:text-white">
                  {viewingUser.name}
                </h3>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  {viewingUser.email} &middot; Role: {viewingUser.role || 'customer'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingUser(null)}
                aria-label="Close user details"
                className="p-1 text-gray-400 hover:text-gray-700 dark:hover:text-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs p-3.5 rounded-xl bg-gray-50 dark:bg-slate-800/60">
              <div>
                <span className="text-gray-500 dark:text-slate-400 block">Phone</span>
                <strong className="text-gray-900 dark:text-white">{viewingUser.phone || '—'}</strong>
              </div>
              <div>
                <span className="text-gray-500 dark:text-slate-400 block">Member Since</span>
                <strong className="text-gray-900 dark:text-white">{viewingUser.joinedDate || '—'}</strong>
              </div>
            </div>

            {viewingUser.role !== 'admin' && addresses.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-400">
                  Storefront Address Book
                </h4>
                <div className="space-y-1.5 text-xs">
                  {addresses.map((a) => (
                    <div key={a.id} className="p-2.5 rounded-lg border border-gray-200 dark:border-slate-800">
                      <span className="font-semibold text-gray-900 dark:text-white">{a.fullName}</span>
                      <p className="text-gray-600 dark:text-slate-300">
                        {a.address}, {a.city}, {a.state} – {a.postalCode}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-400">
                Order History ({viewingUser.orderCount})
              </h4>
              {viewingUser.userOrders.length === 0 ? (
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  No orders matched for this account.
                </p>
              ) : (
                <div className="space-y-2">
                  {viewingUser.userOrders.map((o) => (
                    <div key={o.id} className="p-2.5 rounded-lg border border-gray-200 dark:border-slate-800 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-gray-900 dark:text-white">{o.orderNumber}</span>
                        <span className="text-gray-500 dark:text-slate-400 ml-2">{o.date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${ORDER_STATUS_BADGE_MAP[o.status] || 'bg-gray-100'}`}>
                          {o.status}
                        </span>
                        <span className="font-bold text-gray-900 dark:text-white">
                          {formatINR(o.total)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
