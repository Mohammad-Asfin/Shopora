import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Lock,
  ShieldAlert,
  Bell,
  Info,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const PHONE_REGEX = /^[+\d\s()-]{7,20}$/;

/**
 * Shared Profile Edit Form (used by both Customer and Admin account views).
 */
export function ProfileEditCard({ user, onCancel, onSaved }) {
  const { updateProfile } = useStore();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setPhone(user?.phone || '');
  }, [user?.name, user?.phone]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaved(false);

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    if (trimmedName.length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (trimmedPhone && !PHONE_REGEX.test(trimmedPhone)) {
      setError('Please enter a valid phone number (7–20 digits/characters).');
      return;
    }

    const res = await updateProfile({ name: trimmedName, phone: trimmedPhone });
    if (!res.ok) {
      setError(res.error || 'Could not update profile.');
      return;
    }
    setSaved(true);
    if (onSaved) onSaved(res.user);
  };

  return (
    <section className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-5">
      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
          Edit Profile
        </h2>
        <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
          Update your display name and contact phone number. Changes persist locally in your browser.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-center gap-2 text-xs text-red-700 dark:text-red-300"
        >
          <AlertCircle size={15} aria-hidden="true" className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {saved && (
        <div
          role="status"
          className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300"
        >
          <CheckCircle2 size={15} aria-hidden="true" className="shrink-0" />
          <span>Profile updated successfully.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4 max-w-xl">
        <div>
          <label
            htmlFor="profile-name"
            className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1.5"
          >
            Full Name
          </label>
          <input
            id="profile-name"
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
              setSaved(false);
            }}
            className="w-full h-10 px-3.5 text-sm rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label
            htmlFor="profile-phone"
            className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1.5"
          >
            Phone Number
          </label>
          <input
            id="profile-phone"
            type="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setError('');
              setSaved(false);
            }}
            placeholder="+91 9876543210"
            className="w-full h-10 px-3.5 text-sm rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1.5"
          >
            Email Address
          </label>
          <input
            id="profile-email"
            type="email"
            value={user?.email || ''}
            disabled
            readOnly
            className="w-full h-10 px-3.5 text-sm rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-100 dark:bg-slate-800/50 text-gray-500 dark:text-slate-400 cursor-not-allowed"
          />
          <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-1">
            Email changes are disabled because account identity is tied to mock authentication.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            className="h-10 px-5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            Save Changes
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="h-10 px-4 border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 text-sm font-semibold rounded-xl transition focus-visible:outline-2 focus-visible:outline-indigo-500"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

/**
 * Shared Security Panel (Password change for registered PBKDF2 users + honest 2FA status).
 */
export function SecurityCard({ user }) {
  const { changeMockPassword } = useStore();
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const isStaticDemo = user?.id === 'user-001' || user?.id === 'user-admin';

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', text: '' });

    if (!currentPw || !newPw) {
      setStatus({ type: 'error', text: 'Please enter both current and new passwords.' });
      return;
    }
    if (newPw.length < 6) {
      setStatus({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPw !== confirmPw) {
      setStatus({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setSubmitting(true);
    const res = await changeMockPassword(currentPw, newPw);
    setSubmitting(false);

    if (!res.ok) {
      setStatus({ type: 'error', text: res.error || 'Could not update password.' });
      return;
    }

    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    setStatus({
      type: 'success',
      text: 'Password updated using salted PBKDF2 hashing.',
    });
  };

  return (
    <div className="space-y-6">
      <section className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Lock size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Password &amp; Mock Authentication
            </h2>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
              Registered accounts use client-side PBKDF2 (SHA-256, 100,000 iterations).
            </p>
          </div>
        </div>

        {isStaticDemo ? (
          <div className="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 flex items-start gap-3 text-xs text-indigo-900 dark:text-indigo-200">
            <Info size={16} aria-hidden="true" className="shrink-0 mt-0.5" />
            <span>
              You are signed in with a built-in demo account. Password updates are disabled for static demo accounts in mock mode.
            </span>
          </div>
        ) : (
          <form onSubmit={handlePasswordSubmit} noValidate className="space-y-4 max-w-md pt-1">
            {status.text && (
              <div
                role={status.type === 'error' ? 'alert' : 'status'}
                className={`p-3 rounded-xl border flex items-center gap-2 text-xs ${
                  status.type === 'error'
                    ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                }`}
              >
                {status.type === 'error' ? (
                  <AlertCircle size={15} aria-hidden="true" className="shrink-0" />
                ) : (
                  <CheckCircle2 size={15} aria-hidden="true" className="shrink-0" />
                )}
                <span>{status.text}</span>
              </div>
            )}

            <div>
              <label htmlFor="sec-cur-pw" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1.5">
                Current Password
              </label>
              <div className="relative">
                <input
                  id="sec-cur-pw"
                  type={showCurrent ? 'text' : 'password'}
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  className="w-full h-10 pl-3.5 pr-10 text-sm rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((p) => !p)}
                  aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                  className="absolute right-0 top-0 h-10 w-10 flex items-center justify-center text-gray-500 dark:text-slate-400"
                >
                  {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="sec-new-pw" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1.5">
                New Password
              </label>
              <div className="relative">
                <input
                  id="sec-new-pw"
                  type={showNew ? 'text' : 'password'}
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full h-10 pl-3.5 pr-10 text-sm rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((p) => !p)}
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  className="absolute right-0 top-0 h-10 w-10 flex items-center justify-center text-gray-500 dark:text-slate-400"
                >
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="sec-confirm-pw" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1.5">
                Confirm New Password
              </label>
              <input
                id="sec-confirm-pw"
                type="password"
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                className="w-full h-10 px-3.5 text-sm rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="h-10 px-5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            >
              {submitting ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}
      </section>

      <section className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <ShieldAlert size={18} aria-hidden="true" />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">
              Two-Factor Authentication (2FA)
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300">
              Unavailable in Mock Mode
            </span>
          </div>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
            Two-factor authentication and server-side token revocation require backend integration and are not enabled in this standalone preview.
          </p>
        </div>
      </section>
    </div>
  );
}

/**
 * Local notification preferences card (persisted in localStorage via StoreContext).
 */
export function NotificationsCard() {
  const { notificationPrefs, updateNotificationPrefs } = useStore();
  const [savedToast, setSavedToast] = useState(false);

  const items = [
    {
      key: 'orderUpdates',
      label: 'Order & Delivery Updates',
      desc: 'Track order confirmations, packing, and delivery milestones.',
    },
    {
      key: 'dealsAndOffers',
      label: 'Deals & Promotional Offers',
      desc: 'Notifications for seasonal discounts and promo codes.',
    },
    {
      key: 'priceDrops',
      label: 'Wishlist Price Drops',
      desc: 'Alerts when saved wishlist items go on sale.',
    },
    {
      key: 'securityAlerts',
      label: 'Account & Security Notices',
      desc: 'Local sign-in and profile update alerts.',
    },
  ];

  const handleToggle = (key) => {
    updateNotificationPrefs({ [key]: !notificationPrefs[key] });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  return (
    <section className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-5">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Bell size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Notification Preferences
            </h2>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
              Preferences are saved locally in your browser. Email/SMS delivery requires backend integration.
            </p>
          </div>
        </div>
        {savedToast && (
          <span role="status" className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            Preferences saved
          </span>
        )}
      </div>

      <div className="divide-y divide-gray-100 dark:divide-slate-800">
        {items.map((item) => {
          const enabled = Boolean(notificationPrefs[item.key]);
          return (
            <div key={item.key} className="py-3.5 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {item.label}
                </p>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                  {item.desc}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                aria-label={item.label}
                onClick={() => handleToggle(item.key)}
                className={`relative w-11 h-6 rounded-full transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                  enabled ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    enabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
