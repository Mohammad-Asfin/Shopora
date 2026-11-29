import React, { useState } from 'react';
import { MapPin, Plus, Pencil, Check, Truck } from 'lucide-react';
import { formatINR, STANDARD_DELIVERY_FEE, EXPRESS_DELIVERY_FEE } from '../../utils/pricing';

const INITIAL_FORM = {
  label: 'Home',
  fullName: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  postalCode: '',
};

function validateAddressForm(values) {
  const errors = {};
  if (!values.fullName.trim()) errors.fullName = 'Recipient name is required.';
  const cleanPhone = values.phone.replace(/[\s-]/g, '');
  if (!/^(?:\+91)?[6-9]\d{9}$/.test(cleanPhone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }
  if (!values.address.trim()) errors.address = 'Street address is required.';
  if (!values.city.trim()) errors.city = 'City is required.';
  if (!values.state.trim()) errors.state = 'State is required.';
  if (!/^[1-9]\d{5}$/.test(values.postalCode.trim())) {
    errors.postalCode = 'Enter a valid 6-digit Indian PIN code.';
  }
  return errors;
}

/**
 * ShippingAddressSection – Screen 5 left column:
 * Shipping Address card (with Change toggle + Add New Address) & Delivery Method card.
 */
export default function ShippingAddressSection({
  addresses,
  selectedAddressId,
  onSelectAddress,
  onAddAddress,
  onUpdateAddress,
  deliveryMethod,
  onDeliveryMethodChange,
  unlockedFreeDelivery,
  addressError,
}) {
  const [changingAddress, setChangingAddress] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) || addresses[0] || null;

  function openAddForm() {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setErrors({});
    setFormOpen(true);
    setChangingAddress(true);
  }

  function openEditForm(addr, e) {
    e.stopPropagation();
    setEditingId(addr.id);
    setForm({
      label: addr.label || 'Home',
      fullName: addr.fullName || '',
      phone: addr.phone || '',
      address: addr.address || '',
      city: addr.city || '',
      state: addr.state || '',
      postalCode: addr.postalCode || '',
    });
    setErrors({});
    setFormOpen(true);
    setChangingAddress(true);
  }

  function handleSaveAddress(e) {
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
    };
    if (editingId) {
      onUpdateAddress(editingId, payload);
      onSelectAddress(editingId);
    } else {
      const created = onAddAddress(payload);
      onSelectAddress(created.id);
    }
    setFormOpen(false);
    setChangingAddress(false);
    setEditingId(null);
    setErrors({});
  }

  return (
    <div className="space-y-4">
      {/* Shipping Address Card */}
      <section
        aria-labelledby="checkout-address-heading"
        className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin size={17} className="text-indigo-600 dark:text-indigo-400" />
            <h2 id="checkout-address-heading" className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
              Shipping Address
            </h2>
          </div>
          {addresses.length > 0 && !formOpen && (
            <button
              type="button"
              onClick={() => setChangingAddress((prev) => !prev)}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 transition"
            >
              {changingAddress ? 'Done' : 'Change'}
            </button>
          )}
        </div>

        {addressError && (
          <p role="alert" className="text-xs font-medium text-red-500">
            {addressError}
          </p>
        )}

        {/* Compact Selected Address Card (when not changing) */}
        {selectedAddress && !changingAddress && !formOpen && (
          <div className="p-3.5 rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/20 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                  <Check size={10} />
                </span>
                <span className="text-xs font-bold text-gray-900 dark:text-white">
                  {selectedAddress.label || 'Address'}
                </span>
              </div>
              {selectedAddress.isCustom && (
                <button
                  type="button"
                  onClick={(e) => openEditForm(selectedAddress, e)}
                  aria-label={`Edit ${selectedAddress.label} address`}
                  className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
                >
                  <Pencil size={11} />
                  Edit
                </button>
              )}
            </div>
            <div className="text-xs font-semibold text-gray-800 dark:text-slate-200">
              {selectedAddress.fullName}
            </div>
            <div className="text-xs text-gray-600 dark:text-slate-400 leading-snug">
              {selectedAddress.address}, {selectedAddress.city}, {selectedAddress.state} – {selectedAddress.postalCode}
            </div>
            {selectedAddress.phone && (
              <div className="text-[11px] text-gray-500 dark:text-slate-400">
                {selectedAddress.phone}
              </div>
            )}
          </div>
        )}

        {/* Expanded Saved Address Selector */}
        {changingAddress && (
          <div className="space-y-2.5" role="radiogroup" aria-label="Saved shipping addresses">
            {addresses.map((addr) => {
              const selected = addr.id === selectedAddressId;
              return (
                <div
                  key={addr.id}
                  role="radio"
                  aria-checked={selected}
                  tabIndex={0}
                  onClick={() => {
                    onSelectAddress(addr.id);
                    if (!formOpen) setChangingAddress(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectAddress(addr.id);
                      if (!formOpen) setChangingAddress(false);
                    }
                  }}
                  className={`p-3 rounded-xl border-2 cursor-pointer transition text-left ${
                    selected
                      ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30'
                      : 'border-gray-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-gray-900 dark:text-white">
                        {addr.label || 'Address'}
                      </span>
                      {addr.isDefault && (
                        <span className="text-[10px] font-semibold bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 px-1.5 py-0.5 rounded">
                          Default
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {addr.isCustom && (
                        <button
                          type="button"
                          onClick={(e) => openEditForm(addr, e)}
                          aria-label={`Edit ${addr.label} address`}
                          className="p-1 rounded text-gray-400 hover:text-indigo-600 transition"
                        >
                          <Pencil size={12} />
                        </button>
                      )}
                      {selected && (
                        <span className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                          <Check size={10} />
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-xs font-semibold text-gray-800 dark:text-slate-200">
                    {addr.fullName}
                  </div>
                  <div className="text-[11px] text-gray-600 dark:text-slate-400 mt-0.5 leading-snug">
                    {addr.address}, {addr.city}, {addr.state} – {addr.postalCode}
                  </div>
                  {addr.phone && (
                    <div className="text-[11px] text-gray-500 dark:text-slate-400 mt-0.5">
                      {addr.phone}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {!formOpen && (
          <button
            type="button"
            onClick={openAddForm}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 pt-1 transition"
          >
            <Plus size={14} />
            Add New Address
          </button>
        )}

        {/* Add / Edit Address Form */}
        {formOpen && (
          <form
            onSubmit={handleSaveAddress}
            noValidate
            className="border-t border-gray-100 dark:border-slate-800 pt-3.5 space-y-3"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-slate-300">
                {editingId ? 'Edit Address' : 'New Shipping Address'}
              </h3>
              <div className="flex items-center gap-1">
                {['Home', 'Office', 'Other'].map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, label: lbl }))}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold border transition ${
                      form.label === lbl
                        ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                        : 'border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-400'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <div>
                <label htmlFor="addr-name" className="block text-[11px] font-medium text-gray-700 dark:text-slate-300 mb-1">
                  Full Name *
                </label>
                <input
                  id="addr-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                  placeholder="Recipient full name"
                  className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.fullName && <p className="text-[11px] text-red-500 mt-0.5">{errors.fullName}</p>}
              </div>

              <div>
                <label htmlFor="addr-phone" className="block text-[11px] font-medium text-gray-700 dark:text-slate-300 mb-1">
                  Phone Number *
                </label>
                <input
                  id="addr-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="+91 9876543210"
                  className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.phone && <p className="text-[11px] text-red-500 mt-0.5">{errors.phone}</p>}
              </div>

              <div>
                <label htmlFor="addr-street" className="block text-[11px] font-medium text-gray-700 dark:text-slate-300 mb-1">
                  Address Line *
                </label>
                <input
                  id="addr-street"
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                  placeholder="House no., street, landmark"
                  className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.address && <p className="text-[11px] text-red-500 mt-0.5">{errors.address}</p>}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="addr-city" className="block text-[11px] font-medium text-gray-700 dark:text-slate-300 mb-1">
                    City *
                  </label>
                  <input
                    id="addr-city"
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                    placeholder="Bangalore"
                    className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  {errors.city && <p className="text-[11px] text-red-500 mt-0.5">{errors.city}</p>}
                </div>

                <div>
                  <label htmlFor="addr-state" className="block text-[11px] font-medium text-gray-700 dark:text-slate-300 mb-1">
                    State *
                  </label>
                  <input
                    id="addr-state"
                    type="text"
                    value={form.state}
                    onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
                    placeholder="Karnataka"
                    className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  {errors.state && <p className="text-[11px] text-red-500 mt-0.5">{errors.state}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="addr-pin" className="block text-[11px] font-medium text-gray-700 dark:text-slate-300 mb-1">
                  PIN Code *
                </label>
                <input
                  id="addr-pin"
                  type="text"
                  maxLength={6}
                  value={form.postalCode}
                  onChange={(e) => setForm((f) => ({ ...f, postalCode: e.target.value }))}
                  placeholder="560001"
                  className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.postalCode && <p className="text-[11px] text-red-500 mt-0.5">{errors.postalCode}</p>}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setEditingId(null);
                  setErrors({});
                }}
                className="h-8 px-3.5 rounded-lg border border-gray-300 dark:border-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-8 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
              >
                {editingId ? 'Update Address' : 'Save Address'}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Delivery Method Card */}
      <section
        aria-labelledby="checkout-delivery-heading"
        className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Truck size={17} className="text-indigo-600 dark:text-indigo-400" />
            <h2 id="checkout-delivery-heading" className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
              Delivery Method
            </h2>
          </div>
          <span className="text-[10px] text-gray-400">Mock demo</span>
        </div>

        <div className="space-y-2">
          {[
            {
              id: 'standard',
              title: 'Standard Delivery (3–5 days)',
              priceLabel: unlockedFreeDelivery ? 'Free' : formatINR(STANDARD_DELIVERY_FEE),
              isFree: unlockedFreeDelivery,
            },
            {
              id: 'express',
              title: 'Express Delivery (1–2 days)',
              priceLabel: formatINR(EXPRESS_DELIVERY_FEE),
              isFree: false,
            },
          ].map((opt) => {
            const active = deliveryMethod === opt.id;
            return (
              <label
                key={opt.id}
                className={`flex items-center justify-between gap-2.5 p-3 rounded-xl border cursor-pointer transition ${
                  active
                    ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30'
                    : 'border-gray-200 dark:border-slate-800 hover:border-indigo-300'
                }`}
              >
                <span className="flex items-center gap-2 text-xs font-medium text-gray-800 dark:text-slate-200">
                  <input
                    type="radio"
                    name="deliveryMethod"
                    checked={active}
                    onChange={() => onDeliveryMethodChange(opt.id)}
                    className="text-indigo-600 focus:ring-indigo-500"
                  />
                  {opt.title}
                </span>
                <span
                  className={`text-xs font-bold shrink-0 ${
                    opt.isFree ? 'text-green-600 dark:text-green-400' : 'text-gray-900 dark:text-white'
                  }`}
                >
                  {opt.priceLabel}
                </span>
              </label>
            );
          })}
        </div>
      </section>
    </div>
  );
}
