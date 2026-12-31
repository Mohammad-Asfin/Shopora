import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  Home,
  Building2,
  MapPin,
  Plus,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Trash2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { INITIAL_ADDRESS_FORM, validateAddressForm } from '../utils/addressValidation';
import Footer from '../components/layout/Footer';

const ADDRESS_LABELS = ['Home', 'Office', 'Other'];

function getAddressIcon(label) {
  const normalized = String(label || '').toLowerCase();
  if (normalized === 'office' || normalized === 'work') return Building2;
  if (normalized === 'other') return MapPin;
  return Home;
}

/**
 * Address Book Page — Reference-matched to Screen 12 (Address Book Desktop).
 * Accessible at /account?tab=addresses.
 */
export default function AddressBookPage() {
  const {
    addresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    cartCount,
  } = useStore();

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_ADDRESS_FORM);
  const [errors, setErrors] = useState({});
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  const nameInputRef = useRef(null);

  useEffect(() => {
    if (formOpen && nameInputRef.current) {
      nameInputRef.current.focus();
    }
  }, [formOpen]);

  function openAddForm() {
    setEditingId(null);
    setConfirmDeleteId(null);
    setForm({
      ...INITIAL_ADDRESS_FORM,
      isDefault: addresses.length === 0,
    });
    setErrors({});
    setFormOpen(true);
  }

  function openEditForm(addr) {
    setEditingId(addr.id);
    setConfirmDeleteId(null);
    setForm({
      label: addr.label || 'Home',
      fullName: addr.fullName || '',
      phone: addr.phone || '',
      address: addr.address || '',
      city: addr.city || '',
      state: addr.state || '',
      postalCode: addr.postalCode || '',
      isDefault: Boolean(addr.isDefault),
    });
    setErrors({});
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setErrors({});
  }

  function handleFieldChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  }

  async function handleSaveAddress(e) {
    e.preventDefault();
    const validation = validateAddressForm(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    const payload = {
      label: form.label,
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      postalCode: form.postalCode.trim(),
      isDefault: Boolean(form.isDefault),
    };

    if (editingId) {
      await updateAddress(editingId, payload);
      setStatusMessage(`Updated ${payload.label} address.`);
    } else {
      await addAddress(payload);
      setStatusMessage(`Added new ${payload.label} address.`);
    }

    closeForm();
  }

  async function handleConfirmDelete(addr) {
    await deleteAddress(addr.id);
    setConfirmDeleteId(null);
    if (editingId === addr.id) {
      closeForm();
    }
    setStatusMessage(`Deleted ${addr.label || 'saved'} address.`);
  }

  async function handleSetDefault(addr) {
    await setDefaultAddress(addr.id);
    setStatusMessage(`${addr.label || 'Address'} set as default shipping address.`);
  }

  return (
    <main id="main-content" className="bg-gray-50 dark:bg-slate-950 flex-1 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-6">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400"
        >
          <Link to="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
            Home
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span className="font-medium text-gray-900 dark:text-slate-100">Address Book</span>
        </nav>

        {/* Reference-matched Address Book Container (Screen 12) */}
        <section
          aria-labelledby="address-book-heading"
          className="max-w-4xl mx-auto bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm p-5 sm:p-7 space-y-5"
        >
          {/* Card Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <img
                src="/images/brand/shopora-mark.svg"
                alt=""
                aria-hidden="true"
                className="w-9 h-9 shrink-0"
              />
              <div>
                <h1
                  id="address-book-heading"
                  className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white tracking-tight"
                >
                  Address Book
                </h1>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  Manage your saved shipping addresses for faster checkout.
                </p>
              </div>
            </div>

            {!formOpen && (
              <button
                type="button"
                onClick={openAddForm}
                className="inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 shrink-0"
              >
                <Plus size={16} aria-hidden="true" />
                Add New Address
              </button>
            )}
          </div>

          {/* Live status feedback */}
          {statusMessage && (
            <div
              role="status"
              aria-live="polite"
              className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 flex items-center justify-between gap-2 text-xs text-emerald-700 dark:text-emerald-300"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="shrink-0" aria-hidden="true" />
                {statusMessage}
              </span>
              <button
                type="button"
                onClick={() => setStatusMessage('')}
                className="text-[11px] font-semibold hover:underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Add / Edit Address Form */}
          {formOpen && (
            <form
              onSubmit={handleSaveAddress}
              noValidate
              aria-label={editingId ? 'Edit address form' : 'Add new address form'}
              className="border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/30 dark:bg-slate-800/50 rounded-xl p-4 sm:p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h2 className="text-sm font-bold text-gray-900 dark:text-white">
                  {editingId ? 'Edit Address' : 'Add New Address'}
                </h2>
                <div className="flex items-center gap-1.5" role="group" aria-label="Address label">
                  {ADDRESS_LABELS.map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => handleFieldChange('label', lbl)}
                      aria-pressed={form.label === lbl}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border transition focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                        form.label === lbl
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:border-indigo-300'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="addr-book-name"
                    className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1"
                  >
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    id="addr-book-name"
                    type="text"
                    autoComplete="name"
                    value={form.fullName}
                    onChange={(e) => handleFieldChange('fullName', e.target.value)}
                    placeholder="John Doe"
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'addr-book-name-err' : undefined}
                    className={`w-full h-10 px-3 text-sm rounded-xl border bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      errors.fullName
                        ? 'border-red-500 dark:border-red-500'
                        : 'border-gray-300 dark:border-slate-700'
                    }`}
                  />
                  {errors.fullName && (
                    <p id="addr-book-name-err" role="alert" className="text-xs text-red-600 dark:text-red-400 mt-1">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="addr-book-phone"
                    className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1"
                  >
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="addr-book-phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                    placeholder="+91 9876543210"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'addr-book-phone-err' : undefined}
                    className={`w-full h-10 px-3 text-sm rounded-xl border bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      errors.phone
                        ? 'border-red-500 dark:border-red-500'
                        : 'border-gray-300 dark:border-slate-700'
                    }`}
                  />
                  {errors.phone && (
                    <p id="addr-book-phone-err" role="alert" className="text-xs text-red-600 dark:text-red-400 mt-1">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="addr-book-street"
                    className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1"
                  >
                    Street Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="addr-book-street"
                    type="text"
                    autoComplete="street-address"
                    value={form.address}
                    onChange={(e) => handleFieldChange('address', e.target.value)}
                    placeholder="123, MG Road"
                    aria-invalid={Boolean(errors.address)}
                    aria-describedby={errors.address ? 'addr-book-street-err' : undefined}
                    className={`w-full h-10 px-3 text-sm rounded-xl border bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      errors.address
                        ? 'border-red-500 dark:border-red-500'
                        : 'border-gray-300 dark:border-slate-700'
                    }`}
                  />
                  {errors.address && (
                    <p id="addr-book-street-err" role="alert" className="text-xs text-red-600 dark:text-red-400 mt-1">
                      {errors.address}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="addr-book-city"
                    className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1"
                  >
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="addr-book-city"
                    type="text"
                    autoComplete="address-level2"
                    value={form.city}
                    onChange={(e) => handleFieldChange('city', e.target.value)}
                    placeholder="Bangalore"
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={errors.city ? 'addr-book-city-err' : undefined}
                    className={`w-full h-10 px-3 text-sm rounded-xl border bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      errors.city
                        ? 'border-red-500 dark:border-red-500'
                        : 'border-gray-300 dark:border-slate-700'
                    }`}
                  />
                  {errors.city && (
                    <p id="addr-book-city-err" role="alert" className="text-xs text-red-600 dark:text-red-400 mt-1">
                      {errors.city}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="addr-book-state"
                    className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1"
                  >
                    State <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="addr-book-state"
                    type="text"
                    autoComplete="address-level1"
                    value={form.state}
                    onChange={(e) => handleFieldChange('state', e.target.value)}
                    placeholder="Karnataka"
                    aria-invalid={Boolean(errors.state)}
                    aria-describedby={errors.state ? 'addr-book-state-err' : undefined}
                    className={`w-full h-10 px-3 text-sm rounded-xl border bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      errors.state
                        ? 'border-red-500 dark:border-red-500'
                        : 'border-gray-300 dark:border-slate-700'
                    }`}
                  />
                  {errors.state && (
                    <p id="addr-book-state-err" role="alert" className="text-xs text-red-600 dark:text-red-400 mt-1">
                      {errors.state}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="addr-book-pin"
                    className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1"
                  >
                    PIN Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="addr-book-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="postal-code"
                    value={form.postalCode}
                    onChange={(e) => handleFieldChange('postalCode', e.target.value)}
                    placeholder="560001"
                    aria-invalid={Boolean(errors.postalCode)}
                    aria-describedby={errors.postalCode ? 'addr-book-pin-err' : undefined}
                    className={`w-full h-10 px-3 text-sm rounded-xl border bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      errors.postalCode
                        ? 'border-red-500 dark:border-red-500'
                        : 'border-gray-300 dark:border-slate-700'
                    }`}
                  />
                  {errors.postalCode && (
                    <p id="addr-book-pin-err" role="alert" className="text-xs text-red-600 dark:text-red-400 mt-1">
                      {errors.postalCode}
                    </p>
                  )}
                </div>

                <div className="flex items-end pb-1.5">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-slate-200 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={form.isDefault}
                      onChange={(e) => handleFieldChange('isDefault', e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500"
                    />
                    Set as default shipping address
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeForm}
                  className="h-9 px-4 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 transition focus-visible:outline-2 focus-visible:outline-indigo-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                >
                  {editingId ? 'Save Changes' : 'Save Address'}
                </button>
              </div>
            </form>
          )}

          {/* Address List or Empty State */}
          {addresses.length === 0 ? (
            <div className="py-12 px-4 text-center flex flex-col items-center border border-dashed border-gray-200 dark:border-slate-800 rounded-xl">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-slate-800 flex items-center justify-center mb-3.5">
                <MapPin size={24} className="text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              </div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white mb-1">
                No saved addresses yet
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-400 max-w-sm mb-5">
                Add a delivery address so you can check out faster on your next order.
              </p>
              {!formOpen && (
                <button
                  type="button"
                  onClick={openAddForm}
                  className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition active:scale-[0.98]"
                >
                  <Plus size={16} aria-hidden="true" />
                  Add New Address
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3.5" role="list" aria-label="Saved addresses">
              {addresses.map((addr) => {
                const Icon = getAddressIcon(addr.label);
                const isDeleting = confirmDeleteId === addr.id;

                return (
                  <article
                    key={addr.id}
                    role="listitem"
                    className="border border-gray-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 bg-white dark:bg-slate-900/70 hover:border-indigo-200 dark:hover:border-slate-700 transition space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 flex items-center justify-center text-gray-700 dark:text-slate-200 shrink-0 mt-0.5">
                          <Icon size={18} aria-hidden="true" />
                        </div>

                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
                              {addr.label || 'Address'}
                            </h2>
                            {addr.isDefault && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                                Default
                              </span>
                            )}
                          </div>

                          {addr.fullName && (
                            <p className="text-xs font-semibold text-gray-800 dark:text-slate-200">
                              {addr.fullName}
                            </p>
                          )}

                          <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 leading-snug">
                            {addr.address}, {addr.city}, {addr.state} {addr.postalCode}
                          </p>

                          {addr.phone && (
                            <p className="text-xs text-gray-500 dark:text-slate-400">
                              {addr.phone}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Card Actions (Screen 12: Edit / Delete + Set as Default) */}
                      <div className="flex items-center gap-4 sm:self-end shrink-0 pl-13 sm:pl-0">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={() => handleSetDefault(addr)}
                            className="text-xs font-medium text-gray-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
                          >
                            Set as Default
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditForm(addr)}
                          aria-label={`Edit ${addr.label || 'address'}`}
                          className="text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(isDeleting ? null : addr.id)}
                          aria-label={`Delete ${addr.label || 'address'}`}
                          aria-expanded={isDeleting}
                          className="text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-red-600 dark:hover:text-red-400 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {/* Delete Confirmation Bar */}
                    {isDeleting && (
                      <div
                        role="alertdialog"
                        aria-label={`Confirm deleting ${addr.label || 'address'}`}
                        className="pt-3 border-t border-gray-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-red-50/70 dark:bg-red-950/30 rounded-lg p-3"
                      >
                        <span className="text-xs font-medium text-red-700 dark:text-red-300 flex items-center gap-1.5">
                          <Trash2 size={14} aria-hidden="true" />
                          Delete this {addr.label || ''} address? Existing placed orders will not be affected.
                        </span>
                        <div className="flex items-center gap-2 self-end sm:self-auto">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="h-8 px-3 rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 transition"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(addr)}
                            className="h-8 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition"
                          >
                            Confirm Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* Natural navigation back to shopping / checkout */}
          <div className="pt-3 border-t border-gray-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Continue Shopping
            </Link>
            <Link
              to={cartCount > 0 ? '/checkout' : '/cart'}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline transition"
            >
              {cartCount > 0 ? 'Proceed to Checkout' : 'View Cart'}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </section>

        <Footer />
      </div>
    </main>
  );
}
