import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, LogOut } from 'lucide-react';
import Footer from '../layout/Footer';

/**
 * Reusable responsive AccountLayout with profile header, desktop left sidebar,
 * mobile scrollable tab navigation, and main content area.
 */
export default function AccountLayout({
  breadcrumbLabel = 'My Account',
  headerContent,
  navItems = [],
  activeSection,
  onSelectSection,
  onLogout,
  children,
}) {
  return (
    <main
      id="main-content"
      className="bg-gray-50 dark:bg-slate-950 flex-1 flex flex-col transition-colors"
    >
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8 flex-1 flex flex-col justify-between gap-10">
        <div className="space-y-6">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400"
          >
            <Link
              to="/"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
            >
              Home
            </Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span className="font-medium text-gray-900 dark:text-white">
              {breadcrumbLabel}
            </span>
          </nav>

          {/* Profile Identity Header */}
          {headerContent}

          {/* Mobile / Tablet Horizontal Tab Bar */}
          {navItems.length > 0 && (
            <nav
              aria-label="Account sections"
              className="lg:hidden -mx-4 px-4 overflow-x-auto scrollbar-hide"
            >
              <div className="flex items-center gap-2 pb-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectSection(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                        isActive
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-200 border-gray-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700'
                      }`}
                    >
                      {Icon && <Icon size={15} aria-hidden="true" />}
                      <span>{item.label}</span>
                      {typeof item.badge === 'number' && item.badge > 0 && (
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </nav>
          )}

          {/* Desktop Two-Column Account Shell */}
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Left Sidebar Navigation (Desktop) */}
            {navItems.length > 0 && (
              <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-3 shadow-sm sticky top-20">
                <nav aria-label="Account navigation" className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectSection(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                          isActive
                            ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold'
                            : 'text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800/80 hover:text-gray-900 dark:hover:text-white'
                        }`}
                      >
                        {Icon && (
                          <Icon
                            size={17}
                            aria-hidden="true"
                            className={
                              isActive
                                ? 'text-indigo-600 dark:text-indigo-400 shrink-0'
                                : 'text-gray-400 dark:text-slate-500 shrink-0'
                            }
                          />
                        )}
                        <span className="truncate">{item.label}</span>
                        {typeof item.badge === 'number' && item.badge > 0 && (
                          <span className="ml-auto bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold px-2 py-0.5 rounded-full leading-none">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>

                {onLogout && (
                  <div className="mt-3 pt-3 border-t border-gray-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={onLogout}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition focus-visible:outline-2 focus-visible:outline-indigo-500"
                    >
                      <LogOut size={17} aria-hidden="true" className="shrink-0" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </aside>
            )}

            {/* Main Content Area */}
            <div className="flex-1 min-w-0 w-full space-y-6">{children}</div>
          </div>
        </div>

        <Footer />
      </div>
    </main>
  );
}
