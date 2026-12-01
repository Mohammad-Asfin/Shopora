import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2, Info, ArrowRight, LogOut } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Footer from '../components/layout/Footer';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REMEMBER_EMAIL_KEY = 'shopora_remember_email';

/**
 * Login Page — Reference-matched to Screen 10 (Login Desktop).
 * Uses existing StoreContext mock auth without backend APIs or hardcoded secrets.
 */
export default function LoginPage() {
  const { currentUser, authenticateUser, logout } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo =
    typeof location.state?.from === 'string' && location.state.from.startsWith('/')
      ? location.state.from
      : '/';

  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem(REMEMBER_EMAIL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return Boolean(localStorage.getItem(REMEMBER_EMAIL_KEY));
    } catch {
      return false;
    }
  });

  const [fieldErrors, setFieldErrors] = useState({ email: '', password: '' });
  const [formError, setFormError] = useState('');
  const [legacyAccountNotice, setLegacyAccountNotice] = useState(false);
  const [forgotNotice, setForgotNotice] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signInSuccess, setSignInSuccess] = useState(false);

  // Clear field-level error as user types
  const handleEmailChange = (e) => {
    const val = e.target.value;
    setEmail(val);
    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
    if (formError) setFormError('');
  };

  const handlePasswordChange = (e) => {
    const val = e.target.value;
    setPassword(val);
    if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
    if (formError) setFormError('');
  };

  const validate = () => {
    const errors = { email: '', password: '' };
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    }

    setFieldErrors(errors);
    return !errors.email && !errors.password;
  };

  useEffect(() => {
    if (!signInSuccess) return undefined;
    const timer = setTimeout(() => {
      navigate(redirectTo, { replace: true });
    }, 300);
    return () => clearTimeout(timer);
  }, [signInSuccess, navigate, redirectTo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || signInSuccess) return;
    setFormError('');
    setLegacyAccountNotice(false);
    setForgotNotice(false);

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const result = await authenticateUser(email.trim(), password, {
        requiredRole: 'customer',
      });

      if (!result.ok) {
        setIsSubmitting(false);
        setLegacyAccountNotice(Boolean(result.legacyAccount));
        setFormError(
          result.error || 'Invalid email or password. No matching account was found.'
        );
        return;
      }

      try {
        if (rememberMe) {
          localStorage.setItem(REMEMBER_EMAIL_KEY, email.trim());
        } else {
          localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
      } catch {
        // ignore storage errors
      }

      setIsSubmitting(false);
      setSignInSuccess(true);
    } catch {
      setIsSubmitting(false);
      setFormError('Unable to sign in right now. Please try again.');
    }
  };

  return (
    <main id="main-content" className="bg-gray-50 dark:bg-slate-950 flex-1 flex flex-col transition-colors">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10 flex-1 flex flex-col justify-between gap-8">
        <div className="flex-1 flex items-center justify-center">
          <section
            aria-labelledby="login-heading"
            className="w-full max-w-4xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-2"
          >
            {/* Left Column — Sign In Form */}
            <div className="p-6 sm:p-10 flex flex-col justify-center">
              {currentUser && !signInSuccess ? (
                <div className="space-y-5">
                  <div>
                    <h1
                      id="login-heading"
                      className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight"
                    >
                      You&apos;re Signed In
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-slate-400 mt-1.5">
                      Currently signed in as{' '}
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {currentUser.name}
                      </span>{' '}
                      ({currentUser.email}).
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shrink-0">
                      {currentUser.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {currentUser.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-slate-400 capitalize">
                        {currentUser.role || 'customer'} account
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    {currentUser.role === 'admin' ? (
                      <Link
                        to="/admin"
                        className="flex-1 inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 px-4 rounded-xl transition active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                      >
                        Go to Admin Console
                        <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                    ) : (
                      <>
                        <Link
                          to="/"
                          className="flex-1 inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 px-4 rounded-xl transition active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                        >
                          Continue Shopping
                          <ArrowRight size={16} aria-hidden="true" />
                        </Link>
                        <Link
                          to="/orders"
                          className="inline-flex items-center justify-center border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 text-sm font-semibold py-2.5 px-4 rounded-xl transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                        >
                          My Orders
                        </Link>
                      </>
                    )}
                  </div>

                  <div className="pt-2 border-t border-gray-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={logout}
                      className="inline-flex items-center gap-2 text-xs font-medium text-red-600 dark:text-red-400 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
                    >
                      <LogOut size={14} aria-hidden="true" />
                      Sign out to switch accounts
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mb-6">
                    <h1
                      id="login-heading"
                      className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white leading-tight tracking-tight"
                    >
                      Welcome Back to Shopora
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-slate-400 mt-1.5">
                      and continue shopping.
                    </p>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300"
                    >
                      <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                      <div className="space-y-1">
                        <span>{formError}</span>
                        {legacyAccountNotice && (
                          <div>
                            <Link
                              to="/register"
                              className="font-semibold underline hover:text-red-900 dark:hover:text-red-100"
                            >
                              Set password on Create Account
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {signInSuccess && (
                    <div
                      role="status"
                      className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 flex items-start gap-2.5 text-xs text-emerald-700 dark:text-emerald-300"
                    >
                      <CheckCircle2 size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                      <span>Signed in successfully! Redirecting...</span>
                    </div>
                  )}

                  {forgotNotice && (
                    <div
                      role="status"
                      className="mb-4 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/60 flex items-start gap-2.5 text-xs text-indigo-800 dark:text-indigo-200"
                    >
                      <Info size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        Password reset is not enabled in this mock storefront preview.
                      </span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    {/* Email Address */}
                    <div>
                      <label
                        htmlFor="login-email"
                        className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1.5"
                      >
                        Email address
                      </label>
                      <input
                        id="login-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={handleEmailChange}
                        placeholder="john@example.com"
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                        className={`w-full h-10 px-3.5 text-sm rounded-xl border bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                          fieldErrors.email
                            ? 'border-red-500 dark:border-red-500'
                            : 'border-gray-300 dark:border-slate-700'
                        }`}
                      />
                      {fieldErrors.email && (
                        <p
                          id="login-email-error"
                          role="alert"
                          className="mt-1.5 text-xs text-red-600 dark:text-red-400"
                        >
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    {/* Password */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="login-password"
                          className="block text-xs font-semibold text-gray-700 dark:text-slate-200"
                        >
                          Password
                        </label>
                        <button
                          type="button"
                          onClick={() => setForgotNotice((prev) => !prev)}
                          className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
                        >
                          Forgot Password?
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          id="login-password"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          required
                          value={password}
                          onChange={handlePasswordChange}
                          placeholder="••••••••"
                          aria-invalid={Boolean(fieldErrors.password)}
                          aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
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
                          {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                        </button>
                      </div>
                      {fieldErrors.password && (
                        <p
                          id="login-password-error"
                          role="alert"
                          className="mt-1.5 text-xs text-red-600 dark:text-red-400"
                        >
                          {fieldErrors.password}
                        </p>
                      )}
                    </div>

                    {/* Remember Me */}
                    <div className="flex items-center gap-2">
                      <input
                        id="remember-me"
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded border-gray-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500 dark:bg-slate-800"
                      />
                      <label
                        htmlFor="remember-me"
                        className="text-xs text-gray-600 dark:text-slate-300 select-none cursor-pointer"
                      >
                        Remember me
                      </label>
                    </div>

                    {/* Primary Submit */}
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
                        <span>Sign In</span>
                      )}
                    </button>
                  </form>

                  {/* Create Account & Admin Console Links */}
                  <div className="mt-5 space-y-2 text-center text-xs text-gray-500 dark:text-slate-400">
                    <p>
                      Don&apos;t have an account?{' '}
                      <Link
                        to="/register"
                        className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
                      >
                        Create Account
                      </Link>
                    </p>
                    <p>
                      Admin?{' '}
                      <Link
                        to="/admin/login"
                        className="font-semibold text-gray-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
                      >
                        Sign in to Admin Console
                      </Link>
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Right Column — Brand Visual Panel matching Screen 10 */}
            <div className="hidden md:flex flex-col items-center justify-center p-10 bg-gradient-to-br from-indigo-50 via-blue-50 to-indigo-100 dark:from-slate-800 dark:via-slate-800/90 dark:to-indigo-950/70 text-center border-l border-gray-100 dark:border-slate-800">
              <div className="w-56 h-52 flex items-center justify-center mb-6" aria-hidden="true">
                <svg
                  viewBox="0 0 240 210"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-full h-full drop-shadow-sm"
                >
                  {/* Soft backdrop circle */}
                  <circle cx="120" cy="105" r="84" fill="#E0E7FF" className="dark:opacity-20" />
                  {/* Back coral bag */}
                  <rect x="128" y="64" width="62" height="78" rx="10" fill="#FB7185" />
                  <path
                    d="M144 64V54C144 45.7157 150.716 39 159 39C167.284 39 174 45.7157 174 54V64"
                    stroke="#E11D48"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  {/* Middle amber bag */}
                  <rect x="52" y="72" width="60" height="76" rx="10" fill="#FBBF24" />
                  <path
                    d="M67 72V62C67 53.7157 73.7157 47 82 47C90.2843 47 97 53.7157 97 62V72"
                    stroke="#D97706"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  {/* Front primary indigo bag */}
                  <rect x="84" y="80" width="76" height="92" rx="12" fill="#4F46E5" />
                  <path
                    d="M104 80V66C104 56.0589 112.059 48 122 48C131.941 48 140 56.0589 140 66V80"
                    stroke="#312E81"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  {/* Bag emblem */}
                  <circle cx="122" cy="126" r="16" fill="#EEF2FF" fillOpacity="0.2" />
                  <path
                    d="M115 126L120 131L130 120"
                    stroke="#FFFFFF"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white leading-snug">
                Great products.
                <br />
                Better prices.
              </h2>
              <p className="text-xs text-gray-600 dark:text-slate-300 mt-2 max-w-[220px]">
                Track orders, manage your wishlist, and enjoy a faster checkout experience.
              </p>
            </div>
          </section>
        </div>

        <Footer />
      </div>
    </main>
  );
}
