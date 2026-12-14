import type { ReactNode } from 'react';
import { cn } from '@/components/ui/cn';

export interface FilterBarProps {
  /** The existing, working filter controls. Rendered as-is — this wrapper
   * never owns filter state and never renders controls itself. */
  children: ReactNode;
  /**
   * Visually-hidden toolbar caption (accessibility label for the region).
   * Hidden by default because the controls rendered inside already
   * carry their own visible labels (chip text, placeholders,
   * select aria-labels) — a visible caption would duplicate them.
   */
  label?: string;
  /** Real result count supplied by the caller. Rendered ONLY when passed —
   * never a placeholder. */
  count?: number;
  className?: string;
}

/**
 * Presentational toolbar wrapper for existing catalog filter controls
 * (M4.3 / M4.4). Server-compatible: no `'use client'`, no state, no
 * interactivity. Wraps on mobile so the toolbar can never cause
 * horizontal scroll.
 */
export function FilterBar({ children, label, count, className }: FilterBarProps) {
  return (
    <div
      role={label ? 'group' : undefined}
      aria-label={label}
      className={cn(
        'flex flex-col gap-3 rounded-kmb-lg border border-border bg-bg-subtle p-3',
        'lg:flex-row lg:items-center lg:justify-between',
        className
      )}
    >
      {children}
      {typeof count === 'number' ? (
        <span
          className="inline-flex min-h-[44px] shrink-0 items-center rounded-xl bg-bg px-3 py-2 text-sm font-semibold text-fg"
          aria-label="count"
        >
          {count}
        </span>
      ) : null}
    </div>
  );
}
