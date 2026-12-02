import React from 'react';

/**
 * Shared right-column illustration and brand message panel for Auth pages
 * (Customer Login and Admin Login).
 */
export default function AuthIllustration({
  heading,
  description,
  showOnMobile = false,
}) {
  return (
    <div
      className={`${
        showOnMobile ? 'flex' : 'hidden md:flex'
      } flex-col items-center justify-center p-6 sm:p-8 md:p-10 bg-gradient-to-br from-indigo-50 via-blue-50 to-indigo-100 dark:from-slate-800 dark:via-slate-800/90 dark:to-indigo-950/70 text-center border-t md:border-t-0 md:border-l border-gray-100 dark:border-slate-800`}
    >
      <div
        className="w-36 h-32 md:w-56 md:h-52 flex items-center justify-center mb-4 md:mb-6"
        aria-hidden="true"
      >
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
      <h2 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white leading-snug">
        {heading}
      </h2>
      <p className="text-xs text-gray-600 dark:text-slate-300 mt-2 max-w-[240px]">
        {description}
      </p>
    </div>
  );
}
