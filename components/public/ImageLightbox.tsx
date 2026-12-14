'use client';

import React, { useEffect, useState } from 'react';
import { ZoomIn, ZoomOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Dialog } from '@/components/ui/Dialog';

interface ImageLightboxProps {
  src: string | null;
  alt?: string;
  onClose: () => void;
  /**
   * Multi-image set. length > 1 → arrow navigation + counter;
   * length === 1 → single-image mode; length === 0 → fallback to `src`.
   * NOT wired to any consumer yet (T7-C): consumers still pass `src`.
   */
  images?: string[];
  /** Initial index into `images`, normalized into the valid range. Default 0. */
  initialIndex?: number;
}

export function ImageLightbox({
  src,
  alt = 'Image preview',
  onClose,
  images,
  initialIndex = 0,
}: ImageLightboxProps) {
  const tc = useTranslations('common');
  const te = useTranslations('publicExtras');

  /* Multi mode ONLY when a >1 set was passed. Single mode otherwise. */
  const multi = Array.isArray(images) && images.length > 1;
  const normalizedInitial = multi
    ? Math.min(Math.max(initialIndex, 0), images.length - 1)
    : 0;
  const [current, setCurrent] = useState(normalizedInitial);
  const [zoomed, setZoomed] = useState(false);

  const activeSrc = multi
    ? (images[current] ?? null)
    : src;

  /* Reset zoom when the active image changes. */
  useEffect(() => {
    setZoomed(false);
  }, [activeSrc]);

  /* Reset index when the set changes. */
  useEffect(() => {
    setCurrent(normalizedInitial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [images, initialIndex]);

  /* Arrow-key navigation — scoped: only while open in multi mode, and
     never when a form field owns the focus. Dialog owns Esc/trap. */
  useEffect(() => {
    if (!multi || !activeSrc) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) {
        return;
      }
      e.preventDefault();
      setCurrent((c) =>
        e.key === 'ArrowLeft'
          ? (c - 1 + images.length) % images.length
          : (c + 1) % images.length
      );
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [multi, activeSrc, images]);

  if (!activeSrc) return null;

  return (
    <Dialog
      open
      onClose={onClose}
      titleId="lightbox-title"
      closeLabel={tc('close')}
      size="lightbox"
      layer="lightbox"
    >
      {/* Dark surface INSIDE the Dialog panel (the panel itself is bg-bg). */}
      <div className="flex max-h-[92vh] flex-col items-center overflow-y-auto rounded-[inherit] bg-primary/90 p-3">
        <div className="mb-2 flex w-full items-center justify-between gap-3 px-1 pr-12">
          <h2 id="lightbox-title" className="sr-only">
            {alt}
          </h2>
          <p className="truncate text-sm font-medium text-white/80" aria-hidden="true">
            {alt}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-label={zoomed ? te('zoomOut') : te('zoomIn')}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              {zoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {multi ? (
          <div className="flex w-full items-center justify-center gap-2">
            <button
              type="button"
              aria-label={te('prevPage')}
              onClick={() => setCurrent((c) => (c - 1 + images.length) % images.length)}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer focus-visible:outline-none focus-visible:shadow-[var(--kmb-focus-ring)]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="max-h-[78vh] max-w-full overflow-auto rounded-xl bg-[color-mix(in_srgb,var(--kmb-raw-black)_40%,transparent)] p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeSrc}
                alt={alt}
                onClick={() => setZoomed((z) => !z)}
                className={`rounded-lg object-contain transition-transform duration-200 cursor-zoom-in ${
                  zoomed ? 'max-h-none w-[1200px] max-w-none cursor-zoom-out' : 'max-h-[74vh] w-auto max-w-full'
                }`}
              />
            </div>
            <button
              type="button"
              aria-label={te('nextPage')}
              onClick={() => setCurrent((c) => (c + 1) % images.length)}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer focus-visible:outline-none focus-visible:shadow-[var(--kmb-focus-ring)]"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="max-h-[78vh] max-w-full overflow-auto rounded-xl bg-[color-mix(in_srgb,var(--kmb-raw-black)_40%,transparent)] p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeSrc}
              alt={alt}
              onClick={() => setZoomed((z) => !z)}
              className={`rounded-lg object-contain transition-transform duration-200 cursor-zoom-in ${
                zoomed ? 'max-h-none w-[1200px] max-w-none cursor-zoom-out' : 'max-h-[74vh] w-auto max-w-full'
              }`}
            />
          </div>
        )}

        {multi ? (
          <p
            aria-live="polite"
            className="mt-2 text-sm font-medium text-white/80"
          >
            {current + 1} / {images.length}
          </p>
        ) : null}
      </div>
    </Dialog>
  );
}
