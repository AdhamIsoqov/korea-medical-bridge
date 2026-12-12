import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
  label: ReactNode;
  selected?: boolean;
  /** Omit to render a static (non-pressable) chip. */
  onValueChange?: (value: string) => void;
}

/**
 * Toggle chip for filter groups. Announces selection via `aria-pressed`;
 * color is never the only selection indicator (pressed chips also change
 * weight and fill).
 */
export function Chip({
  value,
  label,
  selected = false,
  onValueChange,
  className,
  type = 'button',
  ...rest
}: ChipProps) {
  return (
    <button
      type={type}
      value={value}
      aria-pressed={selected}
      onClick={onValueChange ? () => onValueChange(value) : undefined}
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-kmb-pill border px-4 text-sm font-medium transition-colors duration-[120ms] ease-[var(--kmb-ease)] focus-visible:outline-none focus-visible:shadow-[var(--kmb-focus-ring)]',
        selected
          ? 'border-action bg-action text-white'
          : 'border-border bg-white text-fg hover:border-action/40 hover:bg-action-subtle',
        className
      )}
      {...rest}
    >
      {label}
    </button>
  );
}
