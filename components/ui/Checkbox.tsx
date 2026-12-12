'use client';

import { useId, type ReactNode } from 'react';
import { cn } from './cn';

export interface CheckboxProps {
  id?: string;
  label: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: boolean;
  className?: string;
  disabled?: boolean;
}

/**
 * Controlled checkbox with label and token-driven error state.
 * Consumer components are client components; `id` is generated when omitted.
 */
export function Checkbox({
  id,
  label,
  checked,
  onChange,
  error = false,
  className,
  disabled = false,
}: CheckboxProps) {
  const generatedId = useId();
  const inputId = id ?? `kmb-checkbox-${generatedId}`;

  return (
    <div className={cn('flex items-start gap-2.5', className)}>
      <input
        id={inputId}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
        className={cn(
          'mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded-kmb-xs border border-border text-action accent-[var(--kmb-color-action)] transition-colors duration-[120ms] focus-visible:outline-none focus-visible:shadow-[var(--kmb-focus-ring)] disabled:cursor-not-allowed disabled:opacity-50',
          error && 'border-danger'
        )}
      />
      <label
        htmlFor={inputId}
        className="cursor-pointer text-sm leading-relaxed text-fg"
      >
        {label}
      </label>
    </div>
  );
}
