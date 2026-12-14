import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

export type BadgeTone =
  | 'neutral'
  | 'action'
  | 'accent'
  | 'warning'
  | 'danger';

const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-bg-subtle text-fg',
  action: 'bg-action-subtle text-action-hover',
  accent: 'bg-accent-subtle text-action-hover',
  warning: 'bg-warning text-fg',
  danger: 'bg-danger/10 text-danger',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  children: ReactNode;
}

/**
 * Small status label. Color never carries meaning alone — always pair a
 * tone with descriptive text.
 */
export function Badge({
  tone = 'neutral',
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-kmb-xs px-2 py-0.5 text-xs font-semibold tracking-[0.01em]',
        TONES[tone],
        className
      )}
      {...rest}
    >
      {children}
    </span>
  );
}
