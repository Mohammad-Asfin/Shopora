import React, { useMemo, useState } from 'react';
import { Plus, Search, Edit3, Trash2, Eye, X, Check } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../utils/pricing';
import { ConfirmDialog, ToastBanner, slugify } from './AdminSharedUI';

const EMPTY_CAT = {
  name: '',
  slug: '',
  description: '',
  image: '/images/categories/electronics.svg',
  status: 'active',
};

export default function AdminCategoriesSection() {
  const {
    categories,
    products,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useStore();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [notice, setNotice] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [form, setForm] = useState(EMPTY_CAT);
  const [slugTouched, setSlugTouched] = useState(false);
  const [formError, setFormError] = useState('');

  const [viewingCat, setViewingCat] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [reassignSlug, setReassignSlug] = useState('');

  const enrichedCategories = useMemo(() => {
    return categories.map((cat) => {
      const catProducts = products.filter(
        (p) => p.category === cat.slug || p.subcategory === cat.slug
      );
      return { ...cat, liveCount: catProducts.length, catProducts };
    });
  }, [categories, products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedCategories.filter((c) => {
      if (q && !c.name.toLowerCase().includes(q) && !c.slug.toLowerCase().includes(q)) {
        return false;
      }
      if (statusFilter !== 'all' && (c.status || 'active') !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [enrichedCategories, query, statusFilter]);

  const openAdd = () => {
    setEditingCat(null);
    setForm(EMPTY_CAT);
    setSlugTouched(false);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingCat(cat);
    setForm({
      name: cat.name || '',
      slug: cat.slug || '',
      description: cat.description || '',
      image: cat.image || '/images/categories/electronics.svg',
      status: cat.status || 'active',
    });
    setSlugTouched(true);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    const payload = {
      name: form.name,
      slug: form.slug || slugify(form.name),
      description: form.description,
      image: form.image,
      status: form.status,
    };

    const res = editingCat
      ? await updateCategory(editingCat.id, payload)
      : await addCategory(payload);

    if (!res.ok) {
      setFormError(res.error);
      return;
    }

    setModalOpen(false);
    setNotice({
      type: 'success',
      text: editingCat
        ? `Updated category "${res.category.name}".`
        : `Created category "${res.category.name}".`,
    });
  };

  const handleToggleStatus = async (cat) => {
    const nextStatus = (cat.status || 'active') === 'active' ? 'inactive' : 'active';
    const res = await updateCategory(cat.id, { status: nextStatus });
    if (res.ok) {
      setNotice({
        type: 'success',
        text: `Category "${cat.name}" is now ${nextStatus}.`,
      });
    } else {
      setNotice({ type: 'error', text: res.error });
    }
  };

  const openDelete = (cat) => {
    setDeleteTarget(cat);
    const other = categories.find((c) => c.id !== cat.id && !c.parentCategory);
    setReassignSlug(other?.slug || '');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteCategory(deleteTarget.id, {
      reassignToSlug: deleteTarget.liveCount > 0 ? reassignSlug : undefined,
    });
    if (!res.ok) {
      setNotice({ type: 'error', text: res.error });
      setDeleteTarget(null);
      return;
    }
    setNotice({
      type: 'success',
      text:
        deleteTarget.liveCount > 0
          ? `Deleted "${deleteTarget.name}" and reassigned ${deleteTarget.liveCount} product(s) to "${reassignSlug}".`
          : `Deleted "${deleteTarget.name}".`,
    });
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-4">
      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      {/* Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search size={15} className="absolute left-3 top-2.5 text-gray-400" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search categories..."
              aria-label="Search categories"
              className="w-full h-9 pl-9 pr-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter category status"
            className="h-9 px-2.5 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="h-9 px-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition shrink-0"
        >
          <Plus size={15} aria-hidden="true" />
          Add Category
        </button>
      </div>

      {/* Category Grid */}
      <section
        aria-label="Categories management"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {filtered.map((cat) => {
          const isActive = (cat.status || 'active') === 'active';
          return (
            <div
              key={cat.id}
              className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-11 h-11 rounded-xl object-contain bg-gray-50 dark:bg-slate-800 p-1.5 shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white truncate">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] text-gray-400 dark:text-slate-500 truncate">
                      /{cat.slug}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleStatus(cat)}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                    isActive
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-400'
                  }`}
                >
                  {isActive ? 'Active' : 'Inactive'}
                </button>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-slate-800 text-xs">
                <span className="text-gray-600 dark:text-slate-300 font-medium">
                  {cat.liveCount} {cat.liveCount === 1 ? 'product' : 'products'}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setViewingCat(cat)}
                    aria-label={`View products in ${cat.name}`}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800"
                  >
                    <Eye size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    aria-label={`Edit ${cat.name}`}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openDelete(cat)}
                    aria-label={`Delete ${cat.name}`}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Add/Edit Category Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cat-modal-title"
        >
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="cat-modal-title" className="text-base font-bold text-gray-900 dark:text-white">
                {editingCat ? 'Edit Category' : 'Add Category'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1 text-gray-400 hover:text-gray-700 dark:hover:text-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div role="alert" className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} noValidate className="space-y-3.5">
              <div>
                <label htmlFor="cat-name" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                  Category Name *
                </label>
                <input
                  id="cat-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      name: val,
                      slug: slugTouched ? prev.slug : slugify(val),
                    }));
                  }}
                  className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="cat-slug" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                  Slug *
                </label>
                <input
                  id="cat-slug"
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setForm((prev) => ({ ...prev, slug: e.target.value }));
                  }}
                  className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="cat-img" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                  Icon / Image Path
                </label>
                <input
                  id="cat-img"
                  type="text"
                  value={form.image}
                  onChange={(e) => setForm((prev) => ({ ...prev, image: e.target.value }))}
                  className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="cat-status" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                  Status
                </label>
                <select
                  id="cat-status"
                  value={form.status}
                  onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
                  className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 px-4 rounded-xl border border-gray-300 dark:border-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                >
                  <Check size={14} />
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Products in Category Modal */}
      {viewingCat && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cat-prods-title"
        >
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-xl p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 id="cat-prods-title" className="text-base font-bold text-gray-900 dark:text-white">
                Products in {viewingCat.name} ({viewingCat.liveCount})
              </h3>
              <button
                type="button"
                onClick={() => setViewingCat(null)}
                aria-label="Close"
                className="p-1 text-gray-400 hover:text-gray-700 dark:hover:text-slate-200"
              >
                <X size={18} />
              </button>
            </div>
            {viewingCat.catProducts.length === 0 ? (
              <p className="text-xs text-gray-500 dark:text-slate-400">
                No products are currently assigned to this category.
              </p>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-slate-800">
                {viewingCat.catProducts.map((p) => (
                  <div key={p.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img src={p.thumbnail} alt="" className="w-8 h-8 rounded object-contain bg-gray-50 dark:bg-slate-800 p-0.5" />
                      <span className="font-semibold text-gray-900 dark:text-white truncate">{p.name}</span>
                    </div>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                      {formatINR(p.price)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Category Confirmation (with reassignment when non-empty) */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={
          deleteTarget?.liveCount > 0
            ? `"${deleteTarget.name}" currently contains ${deleteTarget.liveCount} product(s). Choose a category to reassign them to before deleting:`
            : `Are you sure you want to delete "${deleteTarget?.name}"?`
        }
        confirmLabel="Delete Category"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      >
        {deleteTarget?.liveCount > 0 && (
          <div>
            <label htmlFor="reassign-cat" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
              Reassign products to
            </label>
            <select
              id="reassign-cat"
              value={reassignSlug}
              onChange={(e) => setReassignSlug(e.target.value)}
              className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100"
            >
              {categories
                .filter((c) => c.id !== deleteTarget.id && !c.parentCategory)
                .map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
            </select>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
