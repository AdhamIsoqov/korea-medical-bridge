import React from 'react';
import Image from 'next/image';

export interface ClinicLogoItem {
  id: number;
  name: string;
  logo: string;
  city: string;
}

interface ClinicsMarqueeProps {
  clinics: ClinicLogoItem[];
}

/** Estimated per-item width (incl. gap) used to size one loop half. */
const EST_ITEM_WIDTH = 320;
/** Viewport widths the track must cover with a single half. */
const EST_MAX_VIEWPORT = 2600;

/**
 * Partner clinics marquee (plan M3.8): borderless logo tiles. The track is
 * repeated enough times that one half always covers the viewport, so the
 * `translateX(-50%)` loop stays seamless even with few clinics. Pauses on
 * hover; logos render in full color; stops completely under
 * `prefers-reduced-motion` (global CSS).
 */
export function ClinicsMarquee({ clinics }: ClinicsMarqueeProps) {
  if (!clinics.length) return null;

  // One "half" must fill the viewport for a seamless -50% translate loop.
  const repeats = Math.max(
    2,
    Math.ceil(EST_MAX_VIEWPORT / (clinics.length * EST_ITEM_WIDTH))
  );
  const halfSet = Array.from({ length: repeats }, () => clinics).flat();

  const renderCard = (clinic: ClinicLogoItem, key: string) => (
    <div
      key={key}
      title={clinic.name}
      className="flex shrink-0 items-center justify-center rounded-kmb-lg border border-border bg-white px-6 py-4 shadow-[0_4px_16px_rgba(16,34,46,0.08)] transition-transform duration-[200ms] hover:scale-[1.03]"
    >
      {clinic.logo ? (
        <Image
          src={clinic.logo}
          alt={clinic.name}
          width={210}
          height={68}
          className="h-12 w-auto max-w-[200px] object-contain"
        />
      ) : (
        <span className="text-sm font-bold text-fg">{clinic.name}</span>
      )}
    </div>
  );

  return (
    <div className="relative overflow-hidden py-4">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent sm:w-16" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent sm:w-16" />

      <div className="animate-kmb-marquee items-center gap-6 sm:gap-8">
        {/* First (accessible) copy */}
        <div className="contents">
          {halfSet.map((clinic, i) => renderCard(clinic, `a-${clinic.id}-${i}`))}
        </div>
        {/* Duplicate track for seamless looping — hidden from AT */}
        <div aria-hidden="true" className="contents">
          {halfSet.map((clinic, i) => renderCard(clinic, `b-${clinic.id}-${i}`))}
        </div>
      </div>
    </div>
  );
}
