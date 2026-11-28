import React, { useState, useEffect } from 'react';

/**
 * ProductImageGallery – Screen 3 primary image + optional thumbnail strip.
 */
export default function ProductImageGallery({
  images = [],
  productName,
  discountPercent = 0,
}) {
  const validImages = images.length > 0 ? images : ['/images/brand/shopora-mark.svg'];
  const [selectedIdx, setSelectedIdx] = useState(0);

  // Reset to first image when product changes
  useEffect(() => {
    setSelectedIdx(0);
  }, [productName, images]);

  const activeSrc = validImages[selectedIdx] || validImages[0];

  return (
    <div className="space-y-3">
      {/* Primary image container */}
      <div className="relative bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden aspect-square flex items-center justify-center p-6 sm:p-8">
        {discountPercent > 0 && (
          <span className="absolute top-3 left-3 z-10 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-md shadow-sm">
            {discountPercent}% OFF
          </span>
        )}
        <img
          src={activeSrc}
          alt={`${productName} – view ${selectedIdx + 1}`}
          className="w-full h-full object-contain transition-opacity duration-200"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/images/brand/shopora-mark.svg';
          }}
        />
      </div>

      {/* Thumbnails (only rendered when product has multiple images) */}
      {validImages.length > 1 && (
        <div
          className="flex items-center gap-2.5 overflow-x-auto pb-1"
          role="list"
          aria-label="Product image thumbnails"
        >
          {validImages.map((src, idx) => {
            const isSelected = idx === selectedIdx;
            return (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                aria-label={`View image ${idx + 1} of ${productName}`}
                aria-pressed={isSelected}
                className={`w-16 h-16 shrink-0 rounded-xl bg-white dark:bg-slate-900 border-2 p-1.5 flex items-center justify-center transition overflow-hidden ${
                  isSelected
                    ? 'border-indigo-600 ring-2 ring-indigo-500/20'
                    : 'border-gray-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700'
                }`}
              >
                <img
                  src={src}
                  alt={`${productName} thumbnail ${idx + 1}`}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/images/brand/shopora-mark.svg';
                  }}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
