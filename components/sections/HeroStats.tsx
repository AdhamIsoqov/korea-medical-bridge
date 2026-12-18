'use client';

import React from 'react';

export interface HeroStat {
  value: string;
  label: string;
}

interface HeroStatsProps {
  stats: HeroStat[];
  ariaLabel: string;
}

/**
 * Glassmorphism stat tiles for the home hero — one DB stat per line.
 */
export function HeroStats({ stats, ariaLabel }: HeroStatsProps) {
  return (
    <aside aria-label={ariaLabel} className="order-first lg:order-none">
      {stats.slice(0, 3).map((stat, i) => (
        <div
          key={`${stat.value}-${i}`}
          className="mb-3 rounded-kmb-lg border border-white/20 bg-white/10 px-4 py-3 shadow-[0_8px_32px_rgba(2,12,27,0.35)] backdrop-blur-md last:mb-0"
        >
          <span className="text-h3 font-bold tracking-[var(--kmb-tracking-tight)] text-white">
            {stat.value}
          </span>{' '}
          <span className="text-sm text-white/90">{stat.label}</span>
        </div>
      ))}
    </aside>
  );
}
