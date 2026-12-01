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

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Dedicated Admin Console Sign-In Page (/admin/login).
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
      className="min-h-screen bg-[#F6F7FB] dark:bg-slate-950 flex flex-col items-center justify-center px-4 py-10 transition-colors"
    >
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="flex items-center gap-2.5">
            <img
              src="/images/brand/shopora-mark.svg"
              alt="Shopora"
              className="w-10 h-10"
            />
            <div className="text-left">
              <span className="text-xl font-bold text-gray-900 dark:text-white block leading-none">
                Shopora
              </span>
              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                Admin Console
              </span>
            </div>
          </div>
        </div>

        <section
          aria-labelledby="admin-login-heading"
          className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 sm:p-8 space-y-5"
        >
          {currentUser && !signInSuccess ? (
            currentUser.role === 'admin' ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                    <ShieldCheck size={20} aria-hidden="true" />
                  </div>
                  <div>
                    <h1
                      id="admin-login-heading"
                      className="text-lg font-bold text-gray-900 dark:text-white"
                    >
                      Administrator Session Active
                    </h1>
                    <p className="text-xs text-gray-500 dark:text-slate-400">
                      Signed in as {currentUser.name} ({currentUser.email})
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 pt-1">
                  <Link
                    to="/admin"
                    className="w-full inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 px-4 rounded-xl transition"
                  >
                    Open Admin Dashboard
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full inline-flex items-center justify-center gap-2 border border-gray-300 dark:border-slate-700 text-xs font-semibold text-red-600 dark:text-red-400 py-2.5 px-4 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                  >
                    <LogOut size={14} aria-hidden="true" />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <h1
                  id="admin-login-heading"
                  className="text-lg font-bold text-gray-900 dark:text-white"
                >
                  Customer Session Active
                </h1>
                <p className="text-xs text-gray-600 dark:text-slate-300">
                  You are currently signed in as{' '}
                  <span className="font-semibold">{currentUser.email}</span> (customer). Sign out to sign in with an administrator account.
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={logout}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold py-2.5 px-4 rounded-xl transition"
                  >
                    <LogOut size={14} aria-hidden="true" />
                    Sign Out
                  </button>
                  <Link
                    to="/"
                    className="flex-1 inline-flex items-center justify-center border border-gray-300 dark:border-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-200 py-2.5 px-4 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 transition"
                  >
                    Storefront
                  </Link>
                </div>
              </div>
            )
          ) : (
            <>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-[11px] font-semibold mb-1">
                  <ShieldCheck size={13} aria-hidden="true" />
                  Restricted Portal
                </div>
                <h1
                  id="admin-login-heading"
                  className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight"
                >
                  Admin Sign In
                </h1>
                <p className="text-sm text-gray-500 dark:text-slate-400">
                  Sign in to manage your Shopora store.
                </p>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300"
                >
                  <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              {signInSuccess && (
                <div
                  role="status"
                  className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 flex items-start gap-2.5 text-xs text-emerald-700 dark:text-emerald-300"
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
                  className="w-full h-10 inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                      Signing in...
                    </>
                  ) : (
                    'Sign In to Admin Console'
                  )}
                </button>
              </form>
            </>
          )}

          <div className="pt-3 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Back to Customer Login
            </Link>
            <Link
              to="/"
              className="text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200 transition"
            >
              Storefront
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
