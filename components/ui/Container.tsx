import type { HTMLAttributes } from 'react';
import { cn } from './cn';

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'default' | 'wide' | 'prose';
}

const SIZES = {
  default: 'max-w-[var(--kmb-container)]',
  wide: 'max-w-[var(--kmb-container-wide)]',
  prose: 'max-w-[68ch]',
} as const;

export function Container({
  size = 'default',
  className,
  ...rest
}: ContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-[var(--kmb-container-gutter)]',
        SIZES[size],
        className
      )}
      {...rest}
    />
  );
}
