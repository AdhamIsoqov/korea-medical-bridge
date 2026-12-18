'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ClipboardList,
  CalendarCheck,
  PlaneTakeoff,
  Languages,
  HeartHandshake,
  type LucideIcon,
} from 'lucide-react';

/** Icon registry — Lucide components cannot be passed from Server Components. */
const STEP_ICONS: Record<string, LucideIcon> = {
  'clipboard-list': ClipboardList,
  calendar: CalendarCheck,
  plane: PlaneTakeoff,
  languages: Languages,
  handshake: HeartHandshake,
};

export interface JourneyStep {
  icon: keyof typeof STEP_ICONS;
  title: string;
  description: string;
}

export interface ProcessTimelineProps {
  steps: JourneyStep[];
  /** Localized word for "step", used in the screen-reader index. */
  stepLabel: string;
}

/**
 * "Patient Journey" — the KMB brand element (plan 19.6): left vertical rail,
 * numbered circles, icons; the rail fills with scroll progress and renders
 * fully static under `prefers-reduced-motion`.
 */
export function ProcessTimeline({ steps, stepLabel }: ProcessTimelineProps) {
  const listRef = useRef<HTMLOListElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) {
      setProgress(1);
      return;
    }

    const update = () => {
      const el = listRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the list top enters the lower half, 1 when its bottom passes mid-viewport
      const total = rect.height + vh * 0.25;
      const passed = vh * 0.75 - rect.top;
      setProgress(Math.min(1, Math.max(0.08, passed / total)));
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div className="relative">
      {/* Rail */}
      <div
        aria-hidden="true"
        className="absolute bottom-2 left-5 top-2 w-0.5 -translate-x-1/2 bg-border"
      >
        <div
          className="w-full origin-top bg-action transition-[height] duration-[200ms] ease-[var(--kmb-ease)]"
          style={{ height: `${Math.round(progress * 100)}%` }}
        />
      </div>

      <ol ref={listRef} className="relative space-y-6 md:space-y-8">
        {steps.map((step, i) => {
          const Icon = STEP_ICONS[step.icon] ?? CalendarCheck;
          return (
            <li key={step.title} className="relative flex gap-5">
              <span className="sr-only">
                {`${stepLabel} ${i + 1}: ${step.title}`}
              </span>
              <span
                aria-hidden="true"
                className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-action-subtle text-sm font-bold text-primary"
              >
                {i + 1}
              </span>
              <div className="w-full rounded-kmb-lg border border-border bg-white p-5 shadow-kmb-sm">
                <div className="flex items-center gap-2.5">
                  <Icon
                    className="h-6 w-6 shrink-0 text-[color:var(--kmb-color-action)]"
                    aria-hidden="true"
                  />
                  <h3 className="text-lg font-semibold text-fg">{step.title}</h3>
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-fg-muted">
                  {step.description}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
