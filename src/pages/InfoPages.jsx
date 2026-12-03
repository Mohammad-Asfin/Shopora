import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Mail, Clock, ShieldCheck, CheckCircle2, ArrowLeft } from 'lucide-react';
import Footer from '../components/layout/Footer';

function InfoPageLayout({ breadcrumb, title, subtitle, children }) {
  return (
    <main id="main-content" className="bg-gray-50 dark:bg-slate-950 flex-1 flex flex-col transition-colors">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10 flex-1 flex flex-col justify-between gap-10">
        <div className="space-y-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400">
            <Link to="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
              Home
            </Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span className="font-medium text-gray-900 dark:text-white">{breadcrumb}</span>
          </nav>

          <section className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 sm:p-10 shadow-sm space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="text-sm text-gray-500 dark:text-slate-400 mt-1.5">
                  {subtitle}
                </p>
              )}
            </div>
            {children}
          </section>
        </div>

        <Footer />
      </div>
    </main>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please fill in your name, email address, and message.');
      return;
    }
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <InfoPageLayout
      breadcrumb="Contact Us"
      title="Contact Us"
      subtitle="Need help with an order, shipping address, or product question? Reach out to Shopora Support."
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-gray-50 dark:bg-slate-800/70 border border-gray-100 dark:border-slate-800 flex items-start gap-3">
            <Mail size={18} className="text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-xs font-bold text-gray-900 dark:text-white">Customer Support</h2>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">support@shopora.example</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-gray-50 dark:bg-slate-800/70 border border-gray-100 dark:border-slate-800 flex items-start gap-3">
            <Clock size={18} className="text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-xs font-bold text-gray-900 dark:text-white">Support Hours</h2>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">Mon – Sat, 9:00 AM – 7:00 PM IST</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-gray-50 dark:bg-slate-800/70 border border-gray-100 dark:border-slate-800 flex items-start gap-3">
            <ShieldCheck size={18} className="text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-xs font-bold text-gray-900 dark:text-white">Order Assistance</h2>
              <Link to="/orders" className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline mt-0.5 inline-block">
                View My Orders
              </Link>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="md:col-span-2 space-y-4">
          {error && (
            <div role="alert" className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}
          {submitted && (
            <div role="status" className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>Thanks for reaching out! Your message has been recorded in this preview storefront.</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1.5">
                Your Name
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full h-10 px-3.5 text-sm rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1.5">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-10 px-3.5 text-sm rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1.5">
              Message
            </label>
            <textarea
              id="contact-message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can we help?"
              className="w-full p-3.5 text-sm rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            className="h-10 px-6 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            Send Message
          </button>
        </form>
      </div>
    </InfoPageLayout>
  );
}

export function TermsPage() {
  return (
    <InfoPageLayout
      breadcrumb="Terms & Conditions"
      title="Terms & Conditions"
      subtitle="Usage terms for the Shopora e-commerce storefront."
    >
      <div className="space-y-4 text-sm text-gray-600 dark:text-slate-300 leading-relaxed">
        <p>
          Welcome to Shopora. This storefront is a frontend demonstration and preview application running with local mock catalog, cart, checkout, and order state.
        </p>
        <h2 className="text-base font-bold text-gray-900 dark:text-white pt-2">1. Orders & Pricing</h2>
        <p>
          All product prices, discounts, delivery fees, and promo codes (such as <code>SHOPORA10</code> and <code>SAVE500</code>) are simulated locally in your browser. No real payments or physical shipments are processed.
        </p>
        <h2 className="text-base font-bold text-gray-900 dark:text-white pt-2">2. Accounts & Access</h2>
        <p>
          Customer and administrator portals are separated by role. Administrator access to <code>/admin</code> is restricted to administrator accounts.
        </p>
      </div>
    </InfoPageLayout>
  );
}

export function PrivacyPage() {
  return (
    <InfoPageLayout
      breadcrumb="Privacy Policy"
      title="Privacy Policy"
      subtitle="How Shopora handles data in your browser."
    >
      <div className="space-y-4 text-sm text-gray-600 dark:text-slate-300 leading-relaxed">
        <p>
          Shopora currently runs in standalone mock mode in your browser without transmitting personal data to an external server.
        </p>
        <h2 className="text-base font-bold text-gray-900 dark:text-white pt-2">1. Browser Storage</h2>
        <p>
          Cart items, wishlist selections, saved addresses, mock orders, theme preference, and active session details are stored locally in <code>localStorage</code> under <code>shopora_*</code> keys.
        </p>
        <h2 className="text-base font-bold text-gray-900 dark:text-white pt-2">2. Credential Handling</h2>
        <p>
          Registered customer mock credentials are derived using Web Crypto PBKDF2 with a per-user random salt so plaintext passwords are not saved in <code>localStorage</code>.
        </p>
      </div>
    </InfoPageLayout>
  );
}

export function NotFoundPage() {
  return (
    <main id="main-content" className="bg-gray-50 dark:bg-slate-950 flex-1 flex flex-col transition-colors">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-10 flex-1 flex flex-col justify-between gap-10">
        <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
          <img
            src="/images/brand/shopora-mark.svg"
            alt="Shopora"
            className="w-16 h-16 mb-5 opacity-90"
          />
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
            404 — Page Not Found
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
            We couldn&apos;t find that page
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 max-w-md mb-6">
            The page you requested may have moved or does not exist.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back to Homepage
            </Link>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 text-sm font-semibold px-5 py-2.5 rounded-xl transition focus-visible:outline-2 focus-visible:outline-indigo-500"
            >
              Browse Products
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    </main>
  );
}
