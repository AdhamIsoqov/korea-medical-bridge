'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ZoomIn } from 'lucide-react';
import { ImageLightbox } from './ImageLightbox';

export interface LocalizedCertificate {
  url: string;
  title: string;
}

interface CertificateGalleryProps {
  items: LocalizedCertificate[];
}

export function CertificateGallery({ items }: CertificateGalleryProps) {
  const [active, setActive] = useState<LocalizedCertificate | null>(null);

  if (!items.length) return null;

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((cert, idx) => (
          <button
            key={`${cert.url}-${idx}`}
            type="button"
            data-testid="certificate-thumb"
            onClick={() => setActive(cert)}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xs transition-all hover:border-[#1D4ED8] hover:shadow-md cursor-pointer"
          >
            <div className="relative aspect-[4/3] w-full bg-slate-50">
              <Image
                src={cert.url}
                alt={cert.title || `Certificate ${idx + 1}`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <span className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1D4ED8] shadow-xs">
                <ZoomIn className="h-4 w-4" />
              </span>
            </div>
            {cert.title ? (
              <div className="p-3.5 text-sm font-semibold text-[#1E293B]">
                {cert.title}
              </div>
            ) : null}
          </button>
        ))}
      </div>

      <ImageLightbox
        src={active?.url ?? null}
        alt={active?.title || 'Certificate'}
        onClose={() => setActive(null)}
      />
    </>
  );
}
