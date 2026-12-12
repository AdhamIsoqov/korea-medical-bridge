import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'on-dark'
  | 'outline-on-dark'
  | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-action text-white hover:bg-action-hover active:translate-y-px shadow-kmb-sm',
  secondary:
    'bg-white text-primary border border-border hover:bg-bg-subtle active:translate-y-px',
  ghost: 'bg-transparent text-action-hover hover:bg-action-subtle',
  'on-dark':
    'bg-white text-primary hover:bg-action-subtle active:translate-y-px',
  'outline-on-dark':
    'bg-transparent text-white border border-white/40 hover:bg-white/10',
  danger: 'bg-danger text-white hover:bg-danger/90 active:translate-y-px',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'min-h-11 px-5 text-base',
  lg: 'min-h-12 px-6 text-base',
};

const BASE =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-kmb-sm font-semibold transition-colors duration-[120ms] ease-[var(--kmb-ease)] focus-visible:outline-none focus-visible:shadow-[var(--kmb-focus-ring)] disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50';

/**
 * Shared class builder so the exact same visual contract can be applied to
 * links (e.g. next/link) that must look like buttons.
 */
export function buttonVariants({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return cn(BASE, VARIANTS[variant], SIZES[size], className);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows an inline spinner and sets `aria-busy`; text is preserved. */
  loading?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  children?: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  iconLeft,
  iconRight,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonVariants({ variant, size, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : (
        iconLeft
      )}
      {children}
      {iconRight}
    </button>
  );
}
