import { cn } from './cn';

/**
 * Shared control anatomy (plan spec 19.2): 44px min touch target, 16px text
 * (prevents iOS auto-zoom), token-driven border/focus/error states.
 */
export const CONTROL_BASE =
  'w-full min-h-11 rounded-kmb-sm border bg-white px-3 py-2 text-base text-fg placeholder:text-fg-muted outline-none transition-[border-color,box-shadow] duration-[120ms] ease-[var(--kmb-ease)] disabled:cursor-not-allowed disabled:bg-bg-subtle disabled:text-fg-muted read-only:bg-bg-subtle';

export const CONTROL_STATE = {
  default:
    'border-border hover:border-[var(--kmb-raw-line-300)] focus:border-action focus:shadow-[var(--kmb-focus-ring-soft)]',
  error:
    'border-danger focus:border-danger focus:shadow-[var(--kmb-focus-ring-soft)]',
} as const;

export function controlClasses(
  error: boolean,
  ...classes: (string | undefined)[]
): string {
  return cn(
    CONTROL_BASE,
    error ? CONTROL_STATE.error : CONTROL_STATE.default,
    ...classes
  );
}
