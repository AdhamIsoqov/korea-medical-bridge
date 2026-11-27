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

export function ClinicsMarquee({ clinics }: ClinicsMarqueeProps) {
  if (!clinics.length) return null;

  const track = [...clinics, ...clinics];

  return (
    <div className="relative overflow-hidden py-4">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent sm:w-16" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent sm:w-16" />

      <div className="animate-kmb-marquee items-center gap-8 sm:gap-12">
        {track.map((clinic, idx) => (
          <div
            key={`${clinic.id}-${idx}`}
            className="flex shrink-0 flex-col items-center justify-center rounded-xl border border-slate-100 bg-white px-5 py-4 shadow-2xs transition-all duration-300 grayscale hover:grayscale-0 hover:border-sky-200 hover:shadow-sm"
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
              <span className="text-sm font-bold text-[#1E293B]">{clinic.name}</span>
            )}
            <span className="mt-2 text-xs font-medium text-[#64748B] whitespace-nowrap">
              {clinic.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
