import React from 'react';
import { CreditCard, Wallet, Smartphone, ShieldAlert } from 'lucide-react';

export const MOCK_PAYMENT_METHODS = [
  {
    id: 'cod',
    label: 'Cash on Delivery',
    description: 'Pay when you receive the order',
    icon: Wallet,
  },
  {
    id: 'card-mock',
    label: 'Card (Mock)',
    description: 'Test payment using dummy card details',
    icon: CreditCard,
  },
  {
    id: 'upi-mock',
    label: 'UPI (Mock)',
    description: 'Test payment using dummy UPI ID',
    icon: Smartphone,
  },
];

/**
 * PaymentMethodSection – Screen 5 middle column:
 * Cash on Delivery (default), highlighted TEST / MOCK PAYMENT info notice,
 * Card (Mock), and UPI (Mock).
 */
export default function PaymentMethodSection({
  selectedMethod,
  onSelectMethod,
  paymentError,
}) {
  const renderOption = (method) => {
    const Icon = method.icon;
    const active = selectedMethod === method.id;
    return (
      <label
        key={method.id}
        className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition ${
          active
            ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30'
            : 'border-gray-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-slate-700'
        }`}
      >
        <input
          type="radio"
          name="paymentMethod"
          value={method.id}
          checked={active}
          onChange={() => onSelectMethod(method.id)}
          className="mt-0.5 text-indigo-600 focus:ring-indigo-500"
        />
        <Icon size={16} className="mt-0.5 shrink-0 text-gray-500 dark:text-slate-400" />
        <div className="min-w-0">
          <div className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
            {method.label}
          </div>
          <div className="text-[11px] text-gray-500 dark:text-slate-400 mt-0.5">
            {method.description}
          </div>
        </div>
      </label>
    );
  };

  return (
    <section
      aria-labelledby="checkout-payment-heading"
      className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CreditCard size={17} className="text-indigo-600 dark:text-indigo-400" />
          <h2 id="checkout-payment-heading" className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
            Payment Method
          </h2>
        </div>
        <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
          Demo Only
        </span>
      </div>

      {paymentError && (
        <p role="alert" className="text-xs font-medium text-red-500">
          {paymentError}
        </p>
      )}

      <div className="space-y-2.5" role="radiogroup" aria-label="Mock payment methods">
        {renderOption(MOCK_PAYMENT_METHODS[0])}

        {/* Highlighted informational notice (NOT a selectable payment option) */}
        <div
          role="note"
          aria-label="Test payment notice"
          className="flex items-start gap-2.5 p-3 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30"
        >
          <ShieldAlert size={16} className="text-red-500 mt-0.5 shrink-0" />
          <div>
            <div className="text-xs font-bold text-red-700 dark:text-red-300 tracking-wide">
              TEST / MOCK PAYMENT
            </div>
            <div className="text-[11px] text-red-600 dark:text-red-400 mt-0.5">
              This is a test payment. No real money will be charged.
            </div>
          </div>
        </div>

        {renderOption(MOCK_PAYMENT_METHODS[1])}
        {renderOption(MOCK_PAYMENT_METHODS[2])}
      </div>
    </section>
  );
}
