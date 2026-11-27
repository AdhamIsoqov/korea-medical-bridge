'use client';

import React, { useEffect, useState } from 'react';
import { X, ZoomIn, ZoomOut } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface ImageLightboxProps {
  src: string | null;
  alt?: string;
  onClose: () => void;
}

export function ImageLightbox({ src, alt = 'Image preview', onClose }: ImageLightboxProps) {
  const tc = useTranslations('common');
  const te = useTranslations('publicExtras');
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setZoomed(false);
  }, [src]);

  useEffect(() => {
    if (!src) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [src, onClose]);

  if (!src) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[90vh] max-w-4xl flex-col items-center rounded-2xl bg-slate-900/90 p-3 shadow-2xl">
        <div className="mb-2 flex w-full items-center justify-between gap-3 px-1">
          <p className="truncate text-sm font-medium text-slate-200">{alt}</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-label={zoomed ? te('zoomOut') : te('zoomIn')}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              {zoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={tc('close')}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="max-h-[78vh] max-w-full overflow-auto rounded-xl bg-black/40 p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            onClick={() => setZoomed((z) => !z)}
            className={`rounded-lg object-contain transition-transform duration-200 cursor-zoom-in ${
              zoomed ? 'max-h-none w-[1200px] max-w-none cursor-zoom-out' : 'max-h-[74vh] w-auto max-w-full'
            }`}
          />
        </div>
      </div>
    </div>
  );
}
