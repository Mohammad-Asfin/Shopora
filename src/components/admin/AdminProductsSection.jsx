import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  X,
  Check,
  Package,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../utils/pricing';
import { ConfirmDialog, ToastBanner, slugify } from './AdminSharedUI';

const PAGE_SIZE = 8;

const EMPTY_FORM = {
  name: '',
  slug: '',
  brand: '',
  category: 'electronics',
  price: '',
  originalPrice: '',
  stock: '10',
  adminLowStockAlert: '5',
  rating: '4.5',
  thumbnail: '/images/products/apple-iphone-15-128gb-1.png',
  additionalImages: '',
  description: '',
  featured: false,
  deal: false,
  isAvailable: true,
};

export default function AdminProductsSection() {
  const {
    products,
    categories,
    addProduct,
    updateProduct,
    deleteProduct,
  } = useStore();

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [availFilter, setAvailFilter] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [page, setPage] = useState(1);

  const [notice, setNotice] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [formError, setFormError] = useState('');

  const [viewingProduct, setViewingProduct] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const uniqueBrands = useMemo(
    () => Array.from(new Set(products.map((p) => p.brand).filter(Boolean))).sort(),
    [products]
  );

  const mainCatOptions = useMemo(
    () => categories.filter((c) => !c.parentCategory),
    [categories]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => {
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.id.toLowerCase().includes(q) &&
        !p.brand.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (catFilter !== 'all' && p.category.toLowerCase() !== catFilter) return false;
      if (brandFilter !== 'all' && p.brand.toLowerCase() !== brandFilter.toLowerCase()) {
        return false;
      }
      if (stockFilter === 'out' && p.stock > 0) return false;
      if (
        stockFilter === 'low' &&
        (p.stock === 0 || p.stock > (p.adminLowStockAlert ?? 5))
      ) {
        return false;
      }
      if (stockFilter === 'in' && p.stock <= 0) return false;
      if (availFilter === 'available' && p.isAvailable === false) return false;
      if (availFilter === 'hidden' && p.isAvailable !== false) return false;
      return true;
    });

    list = [...list];
    switch (sortBy) {
      case 'name':
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'stock-asc':
        list.sort((a, b) => a.stock - b.stock);
        break;
      case 'updated':
        list.sort((a, b) =>
          String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''))
        );
        break;
      default:
        break;
    }
    return list;
  }, [products, query, catFilter, brandFilter, stockFilter, availFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openAdd = () => {
    setEditingProduct(null);
    setForm({
      ...EMPTY_FORM,
      category: mainCatOptions[0]?.slug || 'electronics',
    });
    setSlugTouched(false);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingProduct(p);
    setForm({
      name: p.name || '',
      slug: p.slug || '',
      brand: p.brand || '',
      category: p.category || 'electronics',
      price: String(p.price ?? ''),
      originalPrice: String(p.originalPrice ?? p.price ?? ''),
      stock: String(p.stock ?? 0),
      adminLowStockAlert: String(p.adminLowStockAlert ?? 5),
      rating: String(p.rating ?? 4.5),
      thumbnail: p.thumbnail || '',
      additionalImages: Array.isArray(p.images) ? p.images.slice(1).join(', ') : '',
      description: p.description || '',
      featured: Boolean(p.featured),
      deal: Boolean(p.deal),
      isAvailable: p.isAvailable !== false,
    });
    setSlugTouched(true);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    const extraImgs = form.additionalImages
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const thumb = form.thumbnail.trim() || '/images/products/apple-iphone-15-128gb-1.png';
    const images = [thumb, ...extraImgs.filter((i) => i !== thumb)];

    const payload = {
      name: form.name,
      slug: form.slug || slugify(form.name),
      brand: form.brand,
      category: form.category,
      price: Number(form.price),
      originalPrice: Number(form.originalPrice || form.price),
      stock: Number(form.stock),
      adminLowStockAlert: Number(form.adminLowStockAlert),
      rating: Number(form.rating || 4.5),
      thumbnail: thumb,
      images,
      description: form.description,
      featured: form.featured,
      deal: form.deal,
      isAvailable: form.isAvailable,
    };

    const res = editingProduct
      ? await updateProduct(editingProduct.id, payload)
      : await addProduct(payload);

    if (!res.ok) {
      setFormError(res.error);
      return;
    }

    setModalOpen(false);
    setNotice({
      type: 'success',
      text: editingProduct
        ? `Updated "${res.product.name}". Storefront catalog synchronized.`
        : `Added "${res.product.name}" to catalog.`,
    });
  };

  const handleToggleAvailability = async (p) => {
    const nextAvail = p.isAvailable === false;
    const res = await updateProduct(p.id, { isAvailable: nextAvail });
    if (res.ok) {
      setNotice({
        type: 'success',
        text: `${p.name} is now ${nextAvail ? 'available' : 'hidden'} on the storefront.`,
      });
    } else {
      setNotice({ type: 'error', text: res.error });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteProduct(deleteTarget.id);
    if (res.ok) {
      setNotice({
        type: 'success',
        text: `Deleted "${deleteTarget.name}". Existing order snapshots remain intact.`,
      });
    } else {
      setNotice({ type: 'error', text: res.error });
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-4">
      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      {/* Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search size={15} className="absolute left-3 top-2.5 text-gray-400" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, ID, brand..."
              aria-label="Search products"
              className="w-full h-9 pl-9 pr-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <select
            value={catFilter}
            onChange={(e) => {
              setCatFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
            className="h-9 px-2.5 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200"
          >
            <option value="all">All Categories</option>
            {mainCatOptions.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={brandFilter}
            onChange={(e) => {
              setBrandFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by brand"
            className="h-9 px-2.5 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200"
          >
            <option value="all">All Brands</option>
            {uniqueBrands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) => {
              setStockFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by stock status"
            className="h-9 px-2.5 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200"
          >
            <option value="all">All Stock</option>
            <option value="in">In Stock</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
          </select>

          <select
            value={availFilter}
            onChange={(e) => {
              setAvailFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by availability"
            className="h-9 px-2.5 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200"
          >
            <option value="all">All Status</option>
            <option value="available">Available</option>
            <option value="hidden">Hidden</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="h-9 px-2.5 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200"
          >
            <option value="featured">Sort: Default</option>
            <option value="name">Sort: Name (A–Z)</option>
            <option value="price-asc">Sort: Price (Low–High)</option>
            <option value="price-desc">Sort: Price (High–Low)</option>
            <option value="stock-asc">Sort: Stock (Low–High)</option>
            <option value="updated">Sort: Recently Updated</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="h-9 px-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-500"
        >
          <Plus size={15} aria-hidden="true" />
          Add Product
        </button>
      </div>

      {/* Table */}
      <section
        aria-label="Catalog products management"
        className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden"
      >
        {paginated.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Package size={28} className="mx-auto text-gray-400" aria-hidden="true" />
            <p className="text-sm font-semibold text-gray-900 dark:text-white">
              No products match these filters
            </p>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Try clearing your search or adding a new product.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead className="bg-gray-50 dark:bg-slate-800/70 text-gray-600 dark:text-slate-300 border-b border-gray-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4 font-semibold">Product</th>
                  <th className="py-3 px-4 font-semibold">Category / Brand</th>
                  <th className="py-3 px-4 font-semibold">Price</th>
                  <th className="py-3 px-4 font-semibold">Stock</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {paginated.map((p) => {
                  const isAvailable = p.isAvailable !== false;
                  const isOut = p.stock <= 0;
                  const isLow = !isOut && p.stock <= (p.adminLowStockAlert ?? 5);
                  return (
                    <tr key={p.id} className="hover:bg-gray-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.thumbnail}
                            alt={p.name}
                            className="w-10 h-10 rounded-lg object-contain bg-gray-50 dark:bg-slate-800 p-1 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-gray-900 dark:text-white truncate max-w-[220px]">
                              {p.name}
                            </div>
                            <div className="text-[11px] text-gray-400 dark:text-slate-500 truncate max-w-[220px]">
                              {p.id}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="capitalize font-medium text-gray-800 dark:text-slate-200">
                          {p.category}
                        </div>
                        <div className="text-[11px] text-gray-500 dark:text-slate-400">
                          {p.brand}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-gray-900 dark:text-white">
                          {formatINR(p.price)}
                        </div>
                        {p.discountPercent > 0 && (
                          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                            {p.discountPercent}% off (MRP {formatINR(p.originalPrice)})
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                            isOut
                              ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                              : isLow
                              ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                              : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                          }`}
                        >
                          {isOut ? 'Out of stock' : `${p.stock} units`}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => handleToggleAvailability(p)}
                          title="Toggle storefront availability"
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition ${
                            isAvailable
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100'
                              : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-400 hover:bg-gray-200'
                          }`}
                        >
                          {isAvailable ? 'Available' : 'Hidden'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingProduct(p)}
                            aria-label={`View ${p.name}`}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800 transition"
                          >
                            <Eye size={15} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            aria-label={`Edit ${p.name}`}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800 transition"
                          >
                            <Edit3 size={15} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(p)}
                            aria-label={`Delete ${p.name}`}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                          >
                            <Trash2 size={15} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between text-xs text-gray-500 dark:text-slate-400">
            <span>
              Showing {paginated.length} of {filtered.length} products
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-lg border border-gray-300 dark:border-slate-700 disabled:opacity-40"
              >
                Prev
              </button>
              <span>
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1 rounded-lg border border-gray-300 dark:border-slate-700 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Add/Edit Product Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
        >
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-xl p-6 space-y-4 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 id="product-modal-title" className="text-lg font-bold text-gray-900 dark:text-white">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-slate-200"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {formError && (
              <div role="alert" className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="prod-name" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                    Product Name *
                  </label>
                  <input
                    id="prod-name"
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
                  <label htmlFor="prod-slug" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                    Slug *
                  </label>
                  <input
                    id="prod-slug"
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
                  <label htmlFor="prod-brand" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                    Brand *
                  </label>
                  <input
                    id="prod-brand"
                    type="text"
                    required
                    value={form.brand}
                    onChange={(e) => setForm((prev) => ({ ...prev, brand: e.target.value }))}
                    className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="prod-cat" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                    Category *
                  </label>
                  <select
                    id="prod-cat"
                    value={form.category}
                    onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                    className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                  >
                    {mainCatOptions.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="prod-price" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                    Selling Price (INR) *
                  </label>
                  <input
                    id="prod-price"
                    type="number"
                    min="1"
                    required
                    value={form.price}
                    onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
                    className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="prod-orig-price" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                    Original Price / MRP (INR)
                  </label>
                  <input
                    id="prod-orig-price"
                    type="number"
                    min="1"
                    value={form.originalPrice}
                    onChange={(e) => setForm((prev) => ({ ...prev, originalPrice: e.target.value }))}
                    className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="prod-stock" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                    Stock Quantity *
                  </label>
                  <input
                    id="prod-stock"
                    type="number"
                    min="0"
                    required
                    value={form.stock}
                    onChange={(e) => setForm((prev) => ({ ...prev, stock: e.target.value }))}
                    className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="prod-alert" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                    Low-Stock Alert Threshold
                  </label>
                  <input
                    id="prod-alert"
                    type="number"
                    min="0"
                    value={form.adminLowStockAlert}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, adminLowStockAlert: e.target.value }))
                    }
                    className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="prod-thumb" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                  Primary Image Path / URL
                </label>
                <input
                  id="prod-thumb"
                  type="text"
                  value={form.thumbnail}
                  onChange={(e) => setForm((prev) => ({ ...prev, thumbnail: e.target.value }))}
                  className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="prod-extra-imgs" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                  Additional Images (comma-separated)
                </label>
                <input
                  id="prod-extra-imgs"
                  type="text"
                  value={form.additionalImages}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, additionalImages: e.target.value }))
                  }
                  placeholder="/images/products/example-2.png"
                  className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="prod-desc" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                  Description
                </label>
                <textarea
                  id="prod-desc"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  className="w-full p-3 text-xs rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                />
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-1 text-xs text-gray-700 dark:text-slate-200">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm((prev) => ({ ...prev, featured: e.target.checked }))}
                    className="rounded text-indigo-600"
                  />
                  Featured Product
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.deal}
                    onChange={(e) => setForm((prev) => ({ ...prev, deal: e.target.checked }))}
                    className="rounded text-indigo-600"
                  />
                  Today&apos;s Deal
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, isAvailable: e.target.checked }))
                    }
                    className="rounded text-indigo-600"
                  />
                  Available on Storefront
                </label>
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t border-gray-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 px-4 rounded-xl border border-gray-300 dark:border-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 px-5 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                >
                  <Check size={14} aria-hidden="true" />
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {viewingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="view-prod-title"
        >
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={viewingProduct.thumbnail}
                  alt={viewingProduct.name}
                  className="w-14 h-14 rounded-xl object-contain bg-gray-50 dark:bg-slate-800 p-1.5"
                />
                <div>
                  <h3 id="view-prod-title" className="text-base font-bold text-gray-900 dark:text-white">
                    {viewingProduct.name}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-slate-400">
                    {viewingProduct.brand} &middot; {viewingProduct.category} &middot; {viewingProduct.id}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingProduct(null)}
                aria-label="Close product details"
                className="p-1 text-gray-400 hover:text-gray-700 dark:hover:text-slate-200"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-xs text-gray-600 dark:text-slate-300 leading-relaxed">
              {viewingProduct.description || 'No description provided.'}
            </p>
            <div className="grid grid-cols-3 gap-3 text-xs p-3 rounded-xl bg-gray-50 dark:bg-slate-800/70">
              <div>
                <span className="text-gray-500 dark:text-slate-400 block">Price</span>
                <strong className="text-gray-900 dark:text-white">{formatINR(viewingProduct.price)}</strong>
              </div>
              <div>
                <span className="text-gray-500 dark:text-slate-400 block">Stock</span>
                <strong className="text-gray-900 dark:text-white">{viewingProduct.stock} units</strong>
              </div>
              <div>
                <span className="text-gray-500 dark:text-slate-400 block">Alert Threshold</span>
                <strong className="text-gray-900 dark:text-white">&le; {viewingProduct.adminLowStockAlert}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}"? It will be removed from the storefront catalog, while existing customer order snapshots remain preserved.`
            : ''
        }
        confirmLabel="Delete Product"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
