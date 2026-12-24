import React, { useState, useEffect } from 'react';
import { Maximize2, X } from 'lucide-react';

/**
 * ProductImageGallery – primary image with click-to-zoom preview + thumbnail strip.
 */
export default function ProductImageGallery({
  images = [],
  productName,
  discountPercent = 0,
  overrideImage = null,
}) {
  const validImages = images.length > 0 ? images : ['/images/brand/shopora-mark.svg'];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  // Reset to first image when product changes
  useEffect(() => {
    setSelectedIdx(0);
  }, [productName, images]);

  useEffect(() => {
    if (!zoomOpen) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') setZoomOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [zoomOpen]);

  const activeSrc = overrideImage || validImages[selectedIdx] || validImages[0];

  return (
    <div className="space-y-3">
      {/* Primary image container */}
      <button
        type="button"
        onClick={() => setZoomOpen(true)}
        aria-label={`Zoom image of ${productName}`}
        className="w-full relative group bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden aspect-square flex items-center justify-center p-6 sm:p-8 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-indigo-500"
      >
        {discountPercent > 0 && (
          <span className="absolute top-3 left-3 z-10 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-md shadow-sm">
            {discountPercent}% OFF
          </span>
        )}
        <span
          aria-hidden="true"
          className="absolute bottom-3 right-3 z-10 w-8 h-8 rounded-full bg-white/90 dark:bg-slate-800/90 border border-gray-200 dark:border-slate-700 flex items-center justify-center text-gray-600 dark:text-slate-300 opacity-80 group-hover:opacity-100 transition shadow-sm"
        >
          <Maximize2 size={14} />
        </span>
        <img
          src={activeSrc}
          alt={`${productName} – view ${selectedIdx + 1}`}
          className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-105"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/images/brand/shopora-mark.svg';
          }}
        />
      </button>

      {/* Thumbnails (only rendered when product has multiple images) */}
      {validImages.length > 1 && (
        <div
          className="flex items-center gap-2.5 overflow-x-auto pb-1"
          role="list"
          aria-label="Product image thumbnails"
        >
          {validImages.map((src, idx) => {
            const isSelected = !overrideImage && idx === selectedIdx;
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

      {/* Lightbox Zoom Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
          role="dialog"
          aria-modal="true"
          aria-label={`Enlarged view of ${productName}`}
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close enlarged image"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition"
          >
            <X size={20} />
          </button>
          <img
            src={activeSrc}
            alt={productName}
            className="max-w-full max-h-[85vh] object-contain rounded-xl bg-white dark:bg-slate-900 p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
