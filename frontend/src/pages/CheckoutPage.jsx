import React, { useMemo, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, ShoppingBag, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getProductById } from '../services/mockDataService';
import { calculateOrderTotals, formatINR } from '../utils/pricing';
import ShippingAddressSection from '../components/checkout/ShippingAddressSection';
import PaymentMethodSection, { MOCK_PAYMENT_METHODS } from '../components/checkout/PaymentMethodSection';
import Footer from '../components/layout/Footer';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const {
    cart,
    appliedCoupon,
    addresses,
    addAddress,
    updateAddress,
    placeMockOrder,
  } = useStore();

  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0] || null;
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddr?.id || '');
  const [deliveryMethod, setDeliveryMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('test-mock');
  const [agreedToTerms, setAgreedToTerms] = useState(true);
  const [formErrors, setFormErrors] = useState({});
  const submittingRef = useRef(false);

  const resolvedItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = getProductById(item.productId);
        if (!product) return null;
        const safeQty = Math.max(1, Math.min(product.stock || 1, Number(item.quantity) || 1));
        return { product, quantity: safeQty };
      })
      .filter(Boolean);
  }, [cart]);

  const totals = useMemo(
    () => calculateOrderTotals(resolvedItems, appliedCoupon, deliveryMethod),
    [resolvedItems, appliedCoupon, deliveryMethod]
  );

  function handlePlaceOrder() {
    if (submittingRef.current) return;
    const errors = {};
    const selectedAddr = addresses.find((a) => a.id === selectedAddressId);
    if (!selectedAddr) {
      errors.address = 'Please select or add a shipping address.';
    }
    const selectedPay = MOCK_PAYMENT_METHODS.find((m) => m.id === paymentMethod);
    if (!selectedPay) {
      errors.payment = 'Please select a mock payment method.';
    }
    if (!agreedToTerms) {
      errors.terms = 'Please agree to the Terms & Conditions.';
    }
    if (resolvedItems.length === 0) {
      errors.cart = 'Your cart is empty.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    submittingRef.current = true;
    setFormErrors({});

    placeMockOrder({
      subtotal: totals.subtotal,
      discount: totals.couponDiscount,
      delivery: totals.deliveryFee,
      total: totals.total,
      paymentMethod: selectedPay.label,
      shippingAddress: {
        fullName: selectedAddr.fullName,
        address: selectedAddr.address,
        city: selectedAddr.city,
        state: selectedAddr.state,
        postalCode: selectedAddr.postalCode,
        phone: selectedAddr.phone,
      },
      estimatedDelivery:
        deliveryMethod === 'express'
          ? 'Illustrative mock estimate: 1–2 days'
          : 'Illustrative mock estimate: 3–5 days',
      items: resolvedItems.map(({ product, quantity }) => ({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
        image: product.thumbnail,
      })),
    });

    navigate('/order-success');
  }

  return (
    <main id="main-content" className="bg-gray-50 dark:bg-slate-950 flex-1 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400">
          <Link to="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
            Home
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          <Link to="/cart" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
            Cart
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span className="font-medium text-gray-900 dark:text-slate-100">Checkout</span>
        </nav>

        {resolvedItems.length === 0 ? (
          /* Empty Cart Guard */
          <section
            aria-label="Empty cart"
            className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-10 sm:p-14 text-center flex flex-col items-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-slate-800 flex items-center justify-center mb-4">
              <ShoppingBag size={28} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-1.5">
              Your cart is empty
            </h1>
            <p className="text-sm text-gray-500 dark:text-slate-400 max-w-sm mb-6">
              Add items to your cart before proceeding to checkout.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition active:scale-95"
            >
              Continue Shopping
              <ArrowRight size={15} />
            </Link>
          </section>
        ) : (
          <>
            {/* Checkout Heading & Stepper */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                Checkout
              </h1>

              <ol
                aria-label="Checkout progress"
                className="flex items-center gap-2 sm:gap-4 text-xs font-semibold"
              >
                {[
                  { num: 1, label: 'Shipping', done: Boolean(selectedAddressId) },
                  { num: 2, label: 'Payment', done: Boolean(paymentMethod) },
                  { num: 3, label: 'Review', done: false },
                ].map((step, i) => (
                  <React.Fragment key={step.label}>
                    {i > 0 && <span className="w-6 h-px bg-gray-300 dark:bg-slate-700" aria-hidden="true" />}
                    <li className="flex items-center gap-1.5">
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] ${
                          step.done
                            ? 'bg-indigo-600 text-white'
                            : 'bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-slate-700'
                        }`}
                      >
                        {step.done ? <CheckCircle2 size={13} /> : step.num}
                      </span>
                      <span className="text-gray-700 dark:text-slate-200">{step.label}</span>
                    </li>
                  </React.Fragment>
                ))}
              </ol>
            </div>

            {/* 2-Column Checkout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Shipping + Delivery + Payment */}
              <div className="lg:col-span-8 space-y-5">
                <ShippingAddressSection
                  addresses={addresses}
                  selectedAddressId={selectedAddressId}
                  onSelectAddress={(id) => {
                    setSelectedAddressId(id);
                    setFormErrors((prev) => ({ ...prev, address: undefined }));
                  }}
                  onAddAddress={addAddress}
                  onUpdateAddress={updateAddress}
                  deliveryMethod={deliveryMethod}
                  onDeliveryMethodChange={setDeliveryMethod}
                  unlockedFreeDelivery={totals.unlockedFreeDelivery}
                  addressError={formErrors.address}
                />

                <PaymentMethodSection
                  selectedMethod={paymentMethod}
                  onSelectMethod={(id) => {
                    setPaymentMethod(id);
                    setFormErrors((prev) => ({ ...prev, payment: undefined }));
                  }}
                  paymentError={formErrors.payment}
                />
              </div>

              {/* Right: Order Summary */}
              <aside
                aria-label="Checkout order summary"
                className="lg:col-span-4 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 sticky top-24"
              >
                <h2 className="text-base font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-slate-800 pb-3">
                  Order Summary
                </h2>

                {/* Compact Items List */}
                <ul className="divide-y divide-gray-100 dark:divide-slate-800 max-h-56 overflow-y-auto pr-1">
                  {resolvedItems.map(({ product, quantity }) => (
                    <li key={product.id} className="py-2.5 flex items-center gap-3">
                      <img
                        src={product.thumbnail}
                        alt={product.name}
                        className="w-11 h-11 rounded-lg bg-gray-50 dark:bg-slate-800 object-contain p-1 shrink-0"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = '/images/brand/shopora-mark.svg';
                        }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-gray-800 dark:text-slate-100 truncate">
                          {product.name}
                        </div>
                        <div className="text-[11px] text-gray-500 dark:text-slate-400">
                          Qty: {quantity}
                        </div>
                      </div>
                      <div className="text-xs font-bold text-gray-900 dark:text-white tabular-nums shrink-0">
                        {formatINR(Math.round(product.price * quantity))}
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Totals */}
                <div className="border-t border-gray-100 dark:border-slate-800 pt-3 space-y-2 text-sm">
                  <div className="flex items-center justify-between text-gray-600 dark:text-slate-300">
                    <span>Items ({totals.itemCount})</span>
                    <span className="font-semibold text-gray-900 dark:text-white tabular-nums">
                      {formatINR(totals.subtotal)}
                    </span>
                  </div>

                  {totals.productSavings > 0 && (
                    <div className="flex items-center justify-between text-green-600 dark:text-green-400">
                      <span>Product Savings</span>
                      <span className="font-semibold tabular-nums">
                        -{formatINR(totals.productSavings)}
                      </span>
                    </div>
                  )}

                  {totals.couponDiscount > 0 && (
                    <div className="flex items-center justify-between text-green-600 dark:text-green-400">
                      <span>Coupon ({appliedCoupon})</span>
                      <span className="font-semibold tabular-nums">
                        -{formatINR(totals.couponDiscount)}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-gray-600 dark:text-slate-300">
                    <span>Delivery</span>
                    <span
                      className={
                        totals.deliveryFee === 0
                          ? 'font-semibold text-green-600 dark:text-green-400'
                          : 'font-semibold text-gray-900 dark:text-white tabular-nums'
                      }
                    >
                      {totals.deliveryFee === 0 ? 'Free' : formatINR(totals.deliveryFee)}
                    </span>
                  </div>
                </div>

                <div className="border-t border-gray-200 dark:border-slate-800 pt-3 flex items-center justify-between">
                  <span className="text-base font-bold text-gray-900 dark:text-white">Total</span>
                  <span className="text-xl font-extrabold text-gray-900 dark:text-white tabular-nums">
                    {formatINR(totals.total)}
                  </span>
                </div>

                {/* Terms Checkbox */}
                <div className="space-y-1">
                  <label className="flex items-center gap-2 text-xs text-gray-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreedToTerms}
                      onChange={(e) => {
                        setAgreedToTerms(e.target.checked);
                        setFormErrors((prev) => ({ ...prev, terms: undefined }));
                      }}
                      className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>I agree to the Terms &amp; Conditions (Mock Demo)</span>
                  </label>
                  {formErrors.terms && (
                    <p role="alert" className="text-[11px] text-red-500">
                      {formErrors.terms}
                    </p>
                  )}
                </div>

                {/* Place Order Button */}
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition active:scale-95 shadow-sm"
                >
                  Place Order
                  <ArrowRight size={15} />
                </button>
              </aside>
            </div>
          </>
        )}

        <Footer />
      </div>
    </main>
  );
}
