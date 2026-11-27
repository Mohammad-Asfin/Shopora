import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Shared site footer matching the Step 2 homepage design.
 */
export default function Footer() {
  return (
    <footer className="border-t border-gray-200 dark:border-slate-800 pt-6 pb-4" aria-label="Site footer">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <img src="/images/brand/shopora-mark.svg" alt="Shopora" className="w-8 h-8" />
          <div>
            <div className="text-sm font-bold text-gray-900 dark:text-white">Shopora</div>
            <div className="text-[10px] text-gray-400">Shop Smart. Live Better.</div>
          </div>
        </div>

        {/* Quick links */}
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-1">
          {[
            { label: 'Electronics', href: '/products?category=electronics' },
            { label: 'Fashion', href: '/products?category=fashion' },
            { label: "Today's Deals", href: '/products?deals=true' },
            { label: 'Contact Us', href: '/contact' },
            { label: 'Terms & Conditions', href: '/terms' },
            { label: 'Privacy Policy', href: '/privacy' },
          ].map(({ label, href }) => (
            <Link
              key={href}
              to={href}
              className="text-xs text-gray-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Copyright */}
        <div className="text-[10px] text-gray-400 sm:text-right whitespace-nowrap">
          &copy; {new Date().getFullYear()} Shopora. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
