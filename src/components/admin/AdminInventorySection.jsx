import React, { useMemo, useState } from 'react';
import { Search, Plus, Minus, Check } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatAccountDate } from '../../utils/accountHelpers';
import { ToastBanner } from './AdminSharedUI';

export default function AdminInventorySection() {
  const { products, updateProduct } = useStore();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('stock-asc');
  const [editingId, setEditingId] = useState(null);
  const [draftStock, setDraftStock] = useState('');
  const [draftAlert, setDraftAlert] = useState('');
  const [notice, setNotice] = useState(null);

  const classified = useMemo(() => {
    return products.map((p) => {
      const stock = Number(p.stock ?? 0);
      const alert = Number(p.adminLowStockAlert ?? 5);
      let health = 'healthy';
      if (stock <= 0) health = 'out';
      else if (stock <= alert || stock <= 5) health = 'low';
      return { ...p, stock, alert, health };
    });
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = classified.filter((p) => {
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (statusFilter !== 'all' && p.health !== statusFilter) return false;
      return true;
    });

    list = [...list];
    if (sortBy === 'stock-asc') list.sort((a, b) => a.stock - b.stock);
    else if (sortBy === 'stock-desc') list.sort((a, b) => b.stock - a.stock);
    else list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [classified, query, statusFilter, sortBy]);

  const handleStepStock = async (p, delta) => {
    const next = Math.max(0, p.stock + delta);
    const res = await updateProduct(p.id, { stock: next });
    if (res.ok) {
      setNotice({
        type: 'success',
        text: `Updated "${p.name}" stock to ${next} units.`,
      });
    } else {
      setNotice({ type: 'error', text: res.error });
    }
  };

  const startEdit = (p) => {
    setEditingId(p.id);
    setDraftStock(String(p.stock));
    setDraftAlert(String(p.alert));
  };

  const saveEdit = async (p) => {
    const s = Number(draftStock);
    const a = Number(draftAlert);
    if (!Number.isFinite(s) || s < 0 || !Number.isFinite(a) || a < 0) {
      setNotice({
        type: 'error',
        text: 'Stock and alert threshold must be zero or positive numbers.',
      });
      return;
    }
    const res = await updateProduct(p.id, { stock: s, adminLowStockAlert: a });
    if (!res.ok) {
      setNotice({ type: 'error', text: res.error });
      return;
    }
    setEditingId(null);
    setNotice({
      type: 'success',
      text: `Saved inventory settings for "${p.name}".`,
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
            placeholder="Search inventory..."
            aria-label="Search inventory"
            className="w-full h-9 pl-9 pr-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Inventory health filter">
          {[
            { id: 'all', label: `All (${classified.length})` },
            { id: 'out', label: `Out of Stock (${classified.filter((p) => p.health === 'out').length})` },
            { id: 'low', label: `Low Stock (${classified.filter((p) => p.health === 'low').length})` },
            { id: 'healthy', label: `Healthy (${classified.filter((p) => p.health === 'healthy').length})` },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setStatusFilter(btn.id)}
              className={`h-8 px-3 rounded-xl text-xs font-semibold border transition ${
                statusFilter === btn.id
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 border-gray-300 dark:border-slate-700'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort inventory"
          className="h-9 px-2.5 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 ml-auto"
        >
          <option value="stock-asc">Sort: Stock (Low–High)</option>
          <option value="stock-desc">Sort: Stock (High–Low)</option>
          <option value="name">Sort: Name</option>
        </select>
      </div>

      {/* Table */}
      <section
        aria-label="Inventory management"
        className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead className="bg-gray-50 dark:bg-slate-800/70 text-gray-600 dark:text-slate-300 border-b border-gray-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4 font-semibold">Product</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Current Stock</th>
                <th className="py-3 px-4 font-semibold">Alert Threshold</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Last Updated</th>
                <th className="py-3 px-4 font-semibold text-right">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {filtered.map((p) => {
                const isEditing = editingId === p.id;
                return (
                  <tr key={p.id} className="hover:bg-gray-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={p.thumbnail}
                          alt={p.name}
                          className="w-9 h-9 rounded-lg object-contain bg-gray-50 dark:bg-slate-800 p-0.5 shrink-0"
                        />
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {p.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 capitalize text-gray-600 dark:text-slate-300">
                      {p.category}
                    </td>
                    <td className="py-3 px-4">
                      {isEditing ? (
                        <input
                          type="number"
                          min="0"
                          aria-label="Edit stock quantity"
                          value={draftStock}
                          onChange={(e) => setDraftStock(e.target.value)}
                          className="w-20 h-8 px-2 text-xs rounded-lg border border-indigo-400 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                        />
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleStepStock(p, -1)}
                            disabled={p.stock <= 0}
                            aria-label={`Decrease stock for ${p.name}`}
                            className="w-6 h-6 rounded border border-gray-300 dark:border-slate-700 flex items-center justify-center disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-slate-800"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="font-bold text-gray-900 dark:text-white min-w-[44px] text-center">
                            {p.stock}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleStepStock(p, 1)}
                            aria-label={`Increase stock for ${p.name}`}
                            className="w-6 h-6 rounded border border-gray-300 dark:border-slate-700 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-slate-800"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {isEditing ? (
                        <input
                          type="number"
                          min="0"
                          aria-label="Edit low-stock alert threshold"
                          value={draftAlert}
                          onChange={(e) => setDraftAlert(e.target.value)}
                          className="w-20 h-8 px-2 text-xs rounded-lg border border-indigo-400 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                        />
                      ) : (
                        <span className="text-gray-600 dark:text-slate-300">&le; {p.alert}</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          p.health === 'out'
                            ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                            : p.health === 'low'
                            ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                            : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                        }`}
                      >
                        {p.health === 'out'
                          ? 'Out of stock'
                          : p.health === 'low'
                          ? 'Low stock'
                          : 'Healthy'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-gray-500 dark:text-slate-400">
                      {p.updatedAt ? formatAccountDate(p.updatedAt) : '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {isEditing ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => saveEdit(p)}
                            className="h-7 px-2.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <Check size={12} /> Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="h-7 px-2 rounded-lg border border-gray-300 dark:border-slate-700 text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEdit(p)}
                          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          Edit
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
