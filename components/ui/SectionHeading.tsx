import type { ReactNode } from 'react';
import { cn } from './cn';

export interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  level?: 2 | 3;
  align?: 'left' | 'center';
  /** Optional right-side action (e.g. a "view all" link), left-aligned layouts. */
  action?: ReactNode;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  level = 2,
  align = 'left',
  action,
  className,
}: SectionHeadingProps) {
  const Tag = level === 2 ? 'h2' : 'h3';
  return (
    <div
      className={cn(
        'flex flex-col gap-3',
        align === 'center' && 'items-center text-center',
        className
      )}
    >
      {eyebrow ? (
        <p className="text-xs font-semibold uppercase tracking-[var(--kmb-tracking-wide)] text-action">
          {eyebrow}
        </p>
      ) : null}
      {action && align !== 'center' ? (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Tag className="text-h2 font-semibold text-fg text-balance">
            {title}
          </Tag>
          {action}
        </div>
      ) : (
        <Tag className="text-h2 font-semibold text-fg text-balance">
          {title}
        </Tag>
      )}
      {description ? (
        <p
          className={cn(
            'text-body-lg text-fg-muted',
            align === 'left' && !action && 'max-w-[60ch]'
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
