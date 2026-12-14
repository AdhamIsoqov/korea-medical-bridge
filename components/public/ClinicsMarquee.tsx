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

/**
 * Partner clinics marquee (plan M3.8): one accessible track + one
 * `aria-hidden` duplicate for the seamless loop. Pauses on hover; stops
 * completely under `prefers-reduced-motion` (global CSS).
 */
export function ClinicsMarquee({ clinics }: ClinicsMarqueeProps) {
  if (!clinics.length) return null;

  const track = [...clinics, ...clinics];
  const half = clinics.length;

  const renderCard = (clinic: ClinicLogoItem, key: string) => (
    <div
      key={key}
      className="flex shrink-0 flex-col items-center justify-center rounded-kmb-lg border border-border bg-white px-5 py-4 shadow-kmb-sm transition-[border-color,filter] duration-[200ms] grayscale hover:border-action/40 hover:grayscale-0"
    >
      {clinic.logo ? (
        <Image
          src={clinic.logo}
          alt={clinic.name}
          width={180}
          height={60}
          className="h-[52px] w-auto max-w-[160px] object-contain"
        />
      ) : (
        <span className="text-sm font-bold text-fg">{clinic.name}</span>
      )}
      <span className="mt-2 whitespace-nowrap text-xs font-medium text-fg-muted">
        {clinic.name}
      </span>
    </div>
  );

  return (
    <div className="relative overflow-hidden py-4">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent sm:w-16" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent sm:w-16" />

      <div className="animate-kmb-marquee items-center gap-8 sm:gap-12">
        {/* First (accessible) copy */}
        <div className="contents">
          {track.slice(0, half).map((clinic) => renderCard(clinic, `a-${clinic.id}`))}
        </div>
        {/* Duplicate track for seamless looping — hidden from AT */}
        <div aria-hidden="true" className="contents">
          {track.slice(half).map((clinic) => renderCard(clinic, `b-${clinic.id}`))}
        </div>
      </div>
    </div>
  );
}
