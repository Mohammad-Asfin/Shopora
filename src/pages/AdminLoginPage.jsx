import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  LogOut,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import AuthIllustration from '../components/auth/AuthIllustration';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Dedicated Admin Console Sign-In Page (/admin/login).
 * Matches Customer Login split-screen composition while retaining Admin Console identity.
 * Accepts admin-role accounts only; no public registration or hardcoded credentials.
 */
export default function AdminLoginPage() {
  const { currentUser, authenticateUser, logout } = useStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({ email: '', password: '' });
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signInSuccess, setSignInSuccess] = useState(false);

  useEffect(() => {
    if (!signInSuccess) return undefined;
    const timer = setTimeout(() => {
      navigate('/admin', { replace: true });
    }, 250);
    return () => clearTimeout(timer);
  }, [signInSuccess, navigate]);

  const validate = () => {
    const errors = { email: '', password: '' };
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = 'Administrator email is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Password is required.';
    }
    setFieldErrors(errors);
    return !errors.email && !errors.password;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || signInSuccess) return;
    setFormError('');

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const result = await authenticateUser(email.trim(), password, {
        requiredRole: 'admin',
      });
      if (!result.ok) {
        setIsSubmitting(false);
        setFormError(
          result.error || 'Invalid administrator credentials. Please try again.'
        );
        return;
      }
      setIsSubmitting(false);
      setSignInSuccess(true);
    } catch {
      setIsSubmitting(false);
      setFormError('Unable to sign in right now. Please try again.');
    }
  };

  return (
    <main
      id="main-content"
      className="bg-gray-50 dark:bg-slate-950 flex-1 flex flex-col transition-colors"
    >
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10 flex-1 flex flex-col justify-center">
        <div className="flex items-center justify-center">
          <section
            aria-labelledby="admin-login-heading"
            className="w-full max-w-4xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-2"
          >
            {/* Left Column — Admin Login Form */}
            <div className="p-6 sm:p-10 flex flex-col justify-center">
              {/* Compact Shopora Admin Console Identity */}
              <div className="flex items-center justify-between gap-3 mb-5">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-indigo-500 rounded-lg py-0.5 pr-1"
                  aria-label="Shopora – go to storefront"
                >
                  <img
                    src="/images/brand/shopora-mark.svg"
                    alt=""
                    aria-hidden="true"
                    className="w-8 h-8 shrink-0"
                  />
                  <span className="flex flex-col justify-center">
                    <span className="text-base font-bold text-gray-900 dark:text-white leading-tight tracking-tight">
                      Shopora
                    </span>
                    <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 leading-tight mt-0.5">
                      Admin Console
                    </span>
                  </span>
                </Link>

                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-[11px] font-semibold shrink-0">
                  <ShieldCheck size={13} aria-hidden="true" />
                  Restricted Admin Portal
                </span>
              </div>

              {currentUser && !signInSuccess ? (
                currentUser.role === 'admin' ? (
                  <div className="space-y-5">
                    <div>
                      <h1
                        id="admin-login-heading"
                        className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight"
                      >
                        Administrator Session Active
                      </h1>
                      <p className="text-sm text-gray-500 dark:text-slate-400 mt-1.5">
                        Signed in as{' '}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {currentUser.name}
                        </span>{' '}
                        ({currentUser.email}).
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shrink-0">
                        {currentUser.name?.charAt(0)?.toUpperCase() || 'A'}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                          {currentUser.name}
                        </p>
                        <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                          Administrator Account
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3">
                      <Link
                        to="/admin"
                        className="w-full h-10 inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 rounded-xl transition active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                      >
                        Go to Admin Console
                        <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        onClick={logout}
                        className="inline-flex items-center gap-2 text-xs font-medium text-red-600 dark:text-red-400 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded w-fit"
                      >
                        <LogOut size={14} aria-hidden="true" />
                        Sign out to switch accounts
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div>
                      <h1
                        id="admin-login-heading"
                        className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight"
                      >
                        Customer Session Active
                      </h1>
                      <p className="text-sm text-gray-500 dark:text-slate-400 mt-1.5">
                        You are currently signed in as{' '}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {currentUser.email}
                        </span>{' '}
                        (customer). Sign out to sign in with an administrator account.
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        onClick={logout}
                        className="flex-1 h-10 inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 rounded-xl transition active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                      >
                        <LogOut size={15} aria-hidden="true" />
                        Sign Out
                      </button>
                      <Link
                        to="/"
                        className="flex-1 h-10 inline-flex items-center justify-center border border-gray-300 dark:border-slate-700 text-sm font-semibold text-gray-700 dark:text-slate-200 px-4 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                      >
                        Back to Storefront
                      </Link>
                    </div>
                  </div>
                )
              ) : (
                <>
                  <div className="mb-6">
                    <h1
                      id="admin-login-heading"
                      className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white leading-tight tracking-tight"
                    >
                      Admin Sign In
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-slate-400 mt-1.5">
                      Sign in to manage your Shopora store.
                    </p>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300"
                    >
                      <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {signInSuccess && (
                    <div
                      role="status"
                      className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 flex items-start gap-2.5 text-xs text-emerald-700 dark:text-emerald-300"
                    >
                      <CheckCircle2 size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                      <span>Authenticated. Opening Admin Console...</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    <div>
                      <label
                        htmlFor="admin-login-email"
                        className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1.5"
                      >
                        Administrator Email
                      </label>
                      <input
                        id="admin-login-email"
                        name="email"
                        type="email"
                        autoComplete="username"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                          if (formError) setFormError('');
                        }}
                        placeholder="admin@shopora.com"
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={fieldErrors.email ? 'admin-login-email-err' : undefined}
                        className={`w-full h-10 px-3.5 text-sm rounded-xl border bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                          fieldErrors.email
                            ? 'border-red-500 dark:border-red-500'
                            : 'border-gray-300 dark:border-slate-700'
                        }`}
                      />
                      {fieldErrors.email && (
                        <p
                          id="admin-login-email-err"
                          role="alert"
                          className="mt-1.5 text-xs text-red-600 dark:text-red-400"
                        >
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="admin-login-password"
                        className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1.5"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="admin-login-password"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          required
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
                            if (formError) setFormError('');
                          }}
                          placeholder="••••••••"
                          aria-invalid={Boolean(fieldErrors.password)}
                          aria-describedby={fieldErrors.password ? 'admin-login-pass-err' : undefined}
                          className={`w-full h-10 pl-3.5 pr-10 text-sm rounded-xl border bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                            fieldErrors.password
                              ? 'border-red-500 dark:border-red-500'
                              : 'border-gray-300 dark:border-slate-700'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          aria-pressed={showPassword}
                          className="absolute right-0 top-0 h-10 w-10 flex items-center justify-center text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 focus-visible:outline-2 focus-visible:outline-indigo-500 rounded-r-xl"
                        >
                          {showPassword ? (
                            <EyeOff size={16} aria-hidden="true" />
                          ) : (
                            <Eye size={16} aria-hidden="true" />
                          )}
                        </button>
                      </div>
                      {fieldErrors.password && (
                        <p
                          id="admin-login-pass-err"
                          role="alert"
                          className="mt-1.5 text-xs text-red-600 dark:text-red-400"
                        >
                          {fieldErrors.password}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting || signInSuccess}
                      aria-busy={isSubmitting}
                      className="w-full h-10 inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                          <span>Signing in...</span>
                        </>
                      ) : (
                        <span>Sign In to Admin Console</span>
                      )}
                    </button>
                  </form>
                </>
              )}

              <div className="mt-6 pt-4 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  Back to Customer Login
                </Link>
                <Link
                  to="/"
                  className="text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200 transition focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
                >
                  Storefront
                </Link>
              </div>
            </div>

            {/* Right Column — Shared Illustration & Admin Brand Message */}
            <AuthIllustration
              showOnMobile
              heading="Your store. Your control."
              description="Manage products, orders, customers, and your Shopora store from one place."
            />
          </section>
        </div>
      </div>
    </main>
  );
}
