import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2, ArrowRight, LogOut } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Footer from '../components/layout/Footer';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Register Page — Reference-matched to Screen 11 (Register Desktop).
 * Uses StoreContext mock auth without backend APIs or plaintext password storage.
 */
export default function RegisterPage() {
  const { currentUser, register, logout } = useStore();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registerSuccess, setRegisterSuccess] = useState(false);

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (formError) setFormError('');
  };

  const validate = () => {
    const errors = {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    };
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      errors.fullName = 'Full name is required.';
    } else if (trimmedName.length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.';
    }

    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return (
      !errors.fullName &&
      !errors.email &&
      !errors.password &&
      !errors.confirmPassword
    );
  };

  useEffect(() => {
    if (!registerSuccess) return undefined;
    const timer = setTimeout(() => {
      navigate('/', { replace: true });
    }, 300);
    return () => clearTimeout(timer);
  }, [registerSuccess, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || registerSuccess) return;
    setFormError('');

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const result = await register({
        name: fullName.trim(),
        email: email.trim(),
        password,
      });

      if (!result.ok) {
        setIsSubmitting(false);
        setFormError(result.error || 'Could not create account.');
        return;
      }

      setIsSubmitting(false);
      setRegisterSuccess(true);
    } catch {
      setIsSubmitting(false);
      setFormError('Could not create account. Please try again.');
    }
  };

  return (
    <main id="main-content" className="bg-gray-50 dark:bg-slate-950 flex-1 flex flex-col transition-colors">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10 flex-1 flex flex-col justify-between gap-8">
        <div className="flex-1 flex items-center justify-center">
          <section
            aria-labelledby="register-heading"
            className="w-full max-w-4xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-2"
          >
            {/* Left Column — Create Account Form */}
            <div className="p-6 sm:p-10 flex flex-col justify-center">
              {currentUser && !registerSuccess ? (
                <div className="space-y-5">
                  <div>
                    <h1
                      id="register-heading"
                      className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight"
                    >
                      Already Signed In
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-slate-400 mt-1.5">
                      You are currently signed in as{' '}
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {currentUser.name}
                      </span>{' '}
                      ({currentUser.email}).
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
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
                  </div>

                  <div className="pt-2 border-t border-gray-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={logout}
                      className="inline-flex items-center gap-2 text-xs font-medium text-red-600 dark:text-red-400 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
                    >
                      <LogOut size={14} aria-hidden="true" />
                      Sign out to create a new account
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mb-5">
                    <h1
                      id="register-heading"
                      className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white leading-tight tracking-tight"
                    >
                      Create Your Account
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-slate-400 mt-1.5">
                      Join Shopora and start your shopping journey.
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

                  {registerSuccess && (
                    <div
                      role="status"
                      className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 flex items-start gap-2.5 text-xs text-emerald-700 dark:text-emerald-300"
                    >
                      <CheckCircle2 size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                      <span>Account created! Signing you in...</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
                    {/* Full Name */}
                    <div>
                      <label
                        htmlFor="register-name"
                        className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1.5"
                      >
                        Full Name
                      </label>
                      <input
                        id="register-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          clearFieldError('fullName');
                        }}
                        placeholder="John Doe"
                        aria-invalid={Boolean(fieldErrors.fullName)}
                        aria-describedby={fieldErrors.fullName ? 'register-name-error' : undefined}
                        className={`w-full h-10 px-3.5 text-sm rounded-xl border bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                          fieldErrors.fullName
                            ? 'border-red-500 dark:border-red-500'
                            : 'border-gray-300 dark:border-slate-700'
                        }`}
                      />
                      {fieldErrors.fullName && (
                        <p
                          id="register-name-error"
                          role="alert"
                          className="mt-1 text-xs text-red-600 dark:text-red-400"
                        >
                          {fieldErrors.fullName}
                        </p>
                      )}
                    </div>

                    {/* Email Address */}
                    <div>
                      <label
                        htmlFor="register-email"
                        className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1.5"
                      >
                        Email address
                      </label>
                      <input
                        id="register-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          clearFieldError('email');
                        }}
                        placeholder="john@example.com"
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
                        className={`w-full h-10 px-3.5 text-sm rounded-xl border bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                          fieldErrors.email
                            ? 'border-red-500 dark:border-red-500'
                            : 'border-gray-300 dark:border-slate-700'
                        }`}
                      />
                      {fieldErrors.email && (
                        <p
                          id="register-email-error"
                          role="alert"
                          className="mt-1 text-xs text-red-600 dark:text-red-400"
                        >
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    {/* Password */}
                    <div>
                      <label
                        htmlFor="register-password"
                        className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1.5"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="register-password"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          required
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            clearFieldError('password');
                          }}
                          placeholder="At least 6 characters"
                          aria-invalid={Boolean(fieldErrors.password)}
                          aria-describedby={fieldErrors.password ? 'register-password-error' : undefined}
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
                          id="register-password-error"
                          role="alert"
                          className="mt-1 text-xs text-red-600 dark:text-red-400"
                        >
                          {fieldErrors.password}
                        </p>
                      )}
                    </div>

                    {/* Confirm Password */}
                    <div>
                      <label
                        htmlFor="register-confirm-password"
                        className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1.5"
                      >
                        Confirm Password
                      </label>
                      <div className="relative">
                        <input
                          id="register-confirm-password"
                          name="confirmPassword"
                          type={showConfirmPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          required
                          value={confirmPassword}
                          onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            clearFieldError('confirmPassword');
                          }}
                          placeholder="Re-enter your password"
                          aria-invalid={Boolean(fieldErrors.confirmPassword)}
                          aria-describedby={
                            fieldErrors.confirmPassword ? 'register-confirm-password-error' : undefined
                          }
                          className={`w-full h-10 pl-3.5 pr-10 text-sm rounded-xl border bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                            fieldErrors.confirmPassword
                              ? 'border-red-500 dark:border-red-500'
                              : 'border-gray-300 dark:border-slate-700'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((prev) => !prev)}
                          aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                          aria-pressed={showConfirmPassword}
                          className="absolute right-0 top-0 h-10 w-10 flex items-center justify-center text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 focus-visible:outline-2 focus-visible:outline-indigo-500 rounded-r-xl"
                        >
                          {showConfirmPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                        </button>
                      </div>
                      {fieldErrors.confirmPassword && (
                        <p
                          id="register-confirm-password-error"
                          role="alert"
                          className="mt-1 text-xs text-red-600 dark:text-red-400"
                        >
                          {fieldErrors.confirmPassword}
                        </p>
                      )}
                    </div>

                    {/* Primary Submit */}
                    <button
                      type="submit"
                      disabled={isSubmitting || registerSuccess}
                      aria-busy={isSubmitting}
                      className="w-full h-10 mt-1 inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                          <span>Creating account...</span>
                        </>
                      ) : (
                        <span>Create Account</span>
                      )}
                    </button>
                  </form>

                  {/* Sign In Link */}
                  <p className="mt-5 text-center text-xs text-gray-500 dark:text-slate-400">
                    Already have an account?{' '}
                    <Link
                      to="/login"
                      className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
                    >
                      Sign In
                    </Link>
                  </p>
                </>
              )}
            </div>

            {/* Right Column — Brand Visual Panel matching Screen 11 */}
            <div className="hidden md:flex flex-col items-center justify-center p-10 bg-gradient-to-br from-indigo-50 via-blue-50 to-indigo-100 dark:from-slate-800 dark:via-slate-800/90 dark:to-indigo-950/70 text-center border-l border-gray-100 dark:border-slate-800">
              <div className="w-56 h-52 flex items-center justify-center mb-6" aria-hidden="true">
                <svg
                  viewBox="0 0 240 210"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-full h-full drop-shadow-sm"
                >
                  <circle cx="120" cy="105" r="84" fill="#E0E7FF" className="dark:opacity-20" />
                  {/* Character / shopper silhouette */}
                  <circle cx="150" cy="70" r="18" fill="#1E293B" />
                  <circle cx="148" cy="73" r="13" fill="#FDBA74" />
                  <path d="M126 150C126 122 136 106 152 106C168 106 178 122 178 150H126Z" fill="#6366F1" />
                  {/* Shopping bag */}
                  <rect x="64" y="88" width="68" height="82" rx="12" fill="#4F46E5" />
                  <path
                    d="M82 88V76C82 67.1634 89.1634 60 98 60C106.837 60 114 67.1634 114 76V88"
                    stroke="#312E81"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                  />
                  {/* Star / sparkle badge */}
                  <circle cx="98" cy="128" r="15" fill="#EEF2FF" fillOpacity="0.22" />
                  <path
                    d="M98 119L100.6 125.1L107 125.7L102.1 129.9L103.6 136.2L98 132.8L92.4 136.2L93.9 129.9L89 125.7L95.4 125.1L98 119Z"
                    fill="#FBBF24"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white leading-snug">
                Shop Smart.
                <br />
                Live Better.
              </h2>
              <p className="text-xs text-gray-600 dark:text-slate-300 mt-2 max-w-[220px]">
                Create your free account for faster checkout, order tracking, and saved wishlists.
              </p>
            </div>
          </section>
        </div>

        <Footer />
      </div>
    </main>
  );
}
