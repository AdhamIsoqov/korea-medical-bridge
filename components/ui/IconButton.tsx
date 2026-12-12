import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';
import type { ButtonSize, ButtonVariant } from './Button';

export interface IconButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Mandatory accessible name — rendered as `aria-label`. */
  label: string;
  icon: ReactNode;
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-action text-white hover:bg-action-hover',
  secondary:
    'bg-white text-primary border border-border hover:bg-bg-subtle',
  ghost: 'bg-transparent text-action-hover hover:bg-action-subtle',
  'on-dark': 'bg-white text-primary hover:bg-action-subtle',
  'outline-on-dark':
    'bg-transparent text-white border border-white/40 hover:bg-white/10',
  danger: 'bg-danger text-white hover:bg-danger/90',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 w-9',
  md: 'h-11 w-11',
  lg: 'h-12 w-12',
};

export function IconButton({
  label,
  icon,
  variant = 'secondary',
  size = 'md',
  className,
  type = 'button',
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-kmb-sm transition-colors duration-[120ms] focus-visible:outline-none focus-visible:shadow-[var(--kmb-focus-ring)] disabled:pointer-events-none disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...rest}
    >
      {icon}
    </button>
  );
}
