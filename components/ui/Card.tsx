import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'article' | 'li' | 'div';
  /** Adds hover/focus elevation for interactive cards. */
  interactive?: boolean;
  padded?: boolean;
  children: ReactNode;
}

export function Card({
  as: Tag = 'div',
  interactive = false,
  padded = true,
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <Tag
      className={cn(
        'rounded-kmb-lg border border-border bg-white shadow-[0_4px_16px_rgba(16,34,46,0.08)]',
        padded && 'p-5 sm:p-6',
        interactive &&
          'transition-[border-color,box-shadow] duration-[200ms] ease-[var(--kmb-ease)] hover:border-action/40 hover:shadow-kmb-md focus-visible:border-action/40 focus-visible:shadow-kmb-md focus-visible:outline-none',
        className
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}
