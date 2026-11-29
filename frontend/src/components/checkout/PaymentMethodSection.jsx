import React from 'react';
import { CreditCard, Wallet, Smartphone, ShieldAlert } from 'lucide-react';

export const MOCK_PAYMENT_METHODS = [
  {
    id: 'cod',
    label: 'Cash on Delivery (Demo)',
    description: 'Pay with cash upon mock order delivery.',
    icon: Wallet,
  },
  {
    id: 'test-mock',
    label: 'TEST / MOCK PAYMENT',
    description: 'This is a test payment. No real money will be charged.',
    icon: ShieldAlert,
    highlight: true,
  },
  {
    id: 'card-mock',
    label: 'Card (Mock)',
    description: 'Demo selection only — no card details collected.',
    icon: CreditCard,
  },
  {
    id: 'upi-mock',
    label: 'UPI (Mock)',
    description: 'Demo selection only — no UPI PIN or ID collected.',
    icon: Smartphone,
  },
];

/**
 * PaymentMethodSection – Screen 5 safe mock payment selector.
 */
export default function PaymentMethodSection({
  selectedMethod,
  onSelectMethod,
  paymentError,
}) {
  return (
    <section
      aria-labelledby="checkout-payment-heading"
      className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CreditCard size={18} className="text-indigo-600 dark:text-indigo-400" />
          <h2 id="checkout-payment-heading" className="text-base font-bold text-gray-900 dark:text-white">
            Payment Method
          </h2>
        </div>
        <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
          Demo / Mock Only
        </span>
      </div>

      {paymentError && (
        <p role="alert" className="text-xs font-medium text-red-500">
          {paymentError}
        </p>
      )}

      <div className="space-y-2.5" role="radiogroup" aria-label="Mock payment methods">
        {MOCK_PAYMENT_METHODS.map((method) => {
          const Icon = method.icon;
          const active = selectedMethod === method.id;
          return (
            <label
              key={method.id}
              className={`flex items-start gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition ${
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
              <Icon
                size={16}
                className={`mt-0.5 shrink-0 ${
                  method.highlight ? 'text-red-500' : 'text-gray-500 dark:text-slate-400'
                }`}
              />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
                  {method.label}
                </div>
                <div
                  className={`text-[11px] mt-0.5 ${
                    method.highlight
                      ? 'text-red-600 dark:text-red-400 font-medium'
                      : 'text-gray-500 dark:text-slate-400'
                  }`}
                >
                  {method.description}
                </div>
              </div>
            </label>
          );
        })}
      </div>
    </section>
  );
}
