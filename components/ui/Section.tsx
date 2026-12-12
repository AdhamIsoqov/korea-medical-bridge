import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  id?: string;
  /** `base` white, `subtle` soft surface, `primary` navy background (white text). */
  tone?: 'base' | 'subtle' | 'primary';
  spacing?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const TONES = {
  base: 'bg-bg text-fg',
  subtle: 'bg-bg-subtle text-fg',
  primary: 'bg-primary text-[var(--kmb-color-on-primary)]',
} as const;

const SPACING = {
  sm: 'py-12',
  md: 'py-[var(--kmb-section-py)]',
  lg: 'py-24',
} as const;

export function Section({
  id,
  tone = 'base',
  spacing = 'md',
  className,
  children,
  ...rest
}: SectionProps) {
  return (
    <section id={id} className={cn(TONES[tone], SPACING[spacing], className)} {...rest}>
      {children}
    </section>
  );
}
