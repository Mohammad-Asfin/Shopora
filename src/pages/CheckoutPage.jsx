import React, { useMemo, useState, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronRight, ShoppingBag, ArrowRight, CheckCircle2, Zap, Loader2, AlertCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { calculateOrderTotals, formatINR } from '../utils/pricing';
import ShippingAddressSection from '../components/checkout/ShippingAddressSection';
import PaymentMethodSection, { MOCK_PAYMENT_METHODS } from '../components/checkout/PaymentMethodSection';
import Footer from '../components/layout/Footer';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    cart,
    appliedCoupon,
    addresses,
    addAddress,
    updateAddress,
    placeMockOrder,
    buyNowItem,
    getProductById,
  } = useStore();

  const isBuyNowMode = searchParams.get('mode') === 'buy-now' && Boolean(buyNowItem?.productId);

  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0] || null;
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddr?.id || '');
  const [deliveryMethod, setDeliveryMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [agreedToTerms, setAgreedToTerms] = useState(true);
  const [formErrors, setFormErrors] = useState({});
  const [isPlacing, setIsPlacing] = useState(false);
  const submittingRef = useRef(false);

  const resolvedItems = useMemo(() => {
    if (isBuyNowMode && buyNowItem) {
      const product = getProductById(buyNowItem.productId);
      if (!product || product.stock <= 0 || product.isAvailable === false) return [];
      const safeQty = Math.max(1, Math.min(product.stock, Number(buyNowItem.quantity) || 1));
      return [
        {
          product,
          quantity: safeQty,
          selectedColor: buyNowItem.selectedColor || '',
          selectedStorage: buyNowItem.selectedStorage || '',
        },
      ];
    }

    return cart
      .map((item) => {
        const product = getProductById(item.productId);
        if (!product || product.stock <= 0 || product.isAvailable === false) return null;
        const safeQty = Math.max(1, Math.min(product.stock || 1, Number(item.quantity) || 1));
        const cartKey =
          item.cartKey ||
          `${item.productId}::${item.selectedColor || ''}::${item.selectedStorage || ''}`;
        return {
          cartKey,
          product,
          quantity: safeQty,
          selectedColor: item.selectedColor || '',
          selectedStorage: item.selectedStorage || '',
        };
      })
      .filter(Boolean);
  }, [isBuyNowMode, buyNowItem, cart, getProductById]);

  const activeCoupon = isBuyNowMode ? null : appliedCoupon;

  const totals = useMemo(
    () => calculateOrderTotals(resolvedItems, activeCoupon, deliveryMethod),
    [resolvedItems, activeCoupon, deliveryMethod]
  );

  const selectedAddr = addresses.find((a) => a.id === selectedAddressId) || defaultAddr;
  const selectedPay = MOCK_PAYMENT_METHODS.find((m) => m.id === paymentMethod);
  const canPlaceOrder =
    resolvedItems.length > 0 &&
    Boolean(selectedAddr) &&
    Boolean(selectedPay) &&
    agreedToTerms;

  async function handlePlaceOrder() {
    if (submittingRef.current) return;
    const errors = {};
    if (!selectedAddr) {
      errors.address = 'Please select or add a shipping address.';
    }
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
    setIsPlacing(true);
    setFormErrors({});

    const now = new Date();
    const fmtDate = (d) =>
      d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    const addDays = (d, days) => {
      const next = new Date(d);
      next.setDate(next.getDate() + days);
      return next;
    };
    const estRange =
      deliveryMethod === 'express'
        ? `${fmtDate(addDays(now, 1))} – ${fmtDate(addDays(now, 2))}`
        : `${fmtDate(addDays(now, 3))} – ${fmtDate(addDays(now, 5))}`;
    const todayShort = now.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });

    const paymentStatus = selectedPay.id === 'cod' ? 'pending' : 'mock_confirmed';

    const result = await placeMockOrder(
      {
        addressId: selectedAddr?.apiId ?? undefined,
        subtotal: totals.subtotal,
        discount: totals.couponDiscount,
        delivery: totals.deliveryFee,
        total: totals.total,
        deliveryMethod:
          deliveryMethod === 'express'
            ? 'Express Delivery (1–2 days)'
            : 'Standard Delivery (3–5 days)',
        paymentMethod: selectedPay.label,
        paymentStatus,
        shippingAddress: {
          fullName: selectedAddr.fullName,
          address: selectedAddr.address,
          city: selectedAddr.city,
          state: selectedAddr.state,
          postalCode: selectedAddr.postalCode,
          phone: selectedAddr.phone,
        },
        estimatedDelivery: estRange,
        trackingSteps: [
          { step: 'Confirmed', date: todayShort, completed: true, current: true },
          { step: 'Packed', date: null, completed: false, current: false },
          { step: 'Shipped', date: null, completed: false, current: false },
          { step: 'Out for Delivery', date: null, completed: false, current: false },
          { step: 'Delivered', date: null, completed: false, current: false },
        ],
        items: resolvedItems.map(({ product, quantity, selectedColor, selectedStorage }) => ({
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity,
          ...(selectedColor ? { selectedColor } : {}),
          ...(selectedStorage ? { selectedStorage } : {}),
          image: product.thumbnail,
        })),
      },
      { isBuyNow: isBuyNowMode }
    );

    if (!result?.ok) {
      submittingRef.current = false;
      setIsPlacing(false);
      setFormErrors({
        cart: result?.error || 'Could not place your order. Please review your cart and try again.',
      });
      return;
    }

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
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                  Checkout
                </h1>
                {isBuyNowMode && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 px-2.5 py-0.5 rounded-full">
                    <Zap size={11} />
                    Direct Buy Now
                  </span>
                )}
              </div>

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

            {/* Screen 5: 3-Column Desktop Checkout Grid (Shipping | Payment | Order Summary) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column: Shipping Address + Delivery Method */}
              <div className="lg:col-span-4">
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
              </div>

              {/* Middle Column: Payment Method */}
              <div className="lg:col-span-4">
                <PaymentMethodSection
                  selectedMethod={paymentMethod}
                  onSelectMethod={(id) => {
                    setPaymentMethod(id);
                    setFormErrors((prev) => ({ ...prev, payment: undefined }));
                  }}
                  paymentError={formErrors.payment}
                />
              </div>

              {/* Right Column: Order Summary */}
              <aside
                aria-label="Checkout order summary"
                className="lg:col-span-4 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 lg:sticky lg:top-24"
              >
                <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-slate-800 pb-3">
                  Order Summary
                </h2>

                {/* Compact Items List */}
                <ul className="divide-y divide-gray-100 dark:divide-slate-800 max-h-52 overflow-y-auto pr-1">
                  {resolvedItems.map(({ cartKey, product, quantity, selectedColor, selectedStorage }) => (
                    <li key={cartKey || product.id} className="py-2.5 flex items-center gap-2.5">
                      <img
                        src={product.thumbnail}
                        alt={product.name}
                        className="w-10 h-10 rounded-lg bg-gray-50 dark:bg-slate-800 object-contain p-1 shrink-0"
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
                          {selectedColor ? ` • ${selectedColor}` : ''}
                          {selectedStorage ? ` • ${selectedStorage}` : ''}
                        </div>
                      </div>
                      <div className="text-xs font-bold text-gray-900 dark:text-white tabular-nums shrink-0">
                        {formatINR(Math.round(product.price * quantity))}
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Totals */}
                <div className="border-t border-gray-100 dark:border-slate-800 pt-3 space-y-2 text-xs sm:text-sm">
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
                      <span>Discount ({activeCoupon})</span>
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
                    <span>
                      I agree to the{' '}
                      <Link to="/terms" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
                        Terms &amp; Conditions
                      </Link>{' '}
                      (Mock Demo)
                    </span>
                  </label>
                  {formErrors.terms && (
                    <p role="alert" className="text-[11px] text-red-500">
                      {formErrors.terms}
                    </p>
                  )}
                </div>

                {formErrors.cart && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-2 text-xs text-red-700 dark:text-red-300"
                  >
                    <AlertCircle size={15} className="shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{formErrors.cart}</span>
                  </div>
                )}

                {/* Place Order Button */}
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={!canPlaceOrder || isPlacing}
                  aria-busy={isPlacing}
                  className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 dark:disabled:bg-slate-700 disabled:cursor-not-allowed text-white text-sm font-semibold flex items-center justify-center gap-2 transition active:scale-95 shadow-sm"
                >
                  {isPlacing ? (
                    <>
                      <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                      Placing Order...
                    </>
                  ) : (
                    <>
                      Place Order
                      <ArrowRight size={15} />
                    </>
                  )}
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
