import {
  Children,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cn } from './cn';

export interface FieldProps {
  /** Must match the control's `id`. Hint/error ids are derived from it. */
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  /** Mark the control `aria-invalid` (also done automatically when `error` is set). */
  invalid?: boolean;
  className?: string;
  /** The form control — exactly one element (Input, Select, Textarea, ...). */
  children: ReactNode;
}

type ControlProps = {
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
};

/**
 * Form field wrapper: label + control + hint + error, wired with
 * `aria-describedby` / `aria-invalid` per WCAG (plan spec 19.2).
 * The single child control receives the `id` and its ARIA attributes are
 * injected automatically (explicit props on the child win).
 */
export function Field({
  id,
  label,
  hint,
  error,
  required = false,
  invalid = false,
  className,
  children,
}: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy =
    [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const child = Children.only(children);
  let control: ReactNode = child;
  if (isValidElement<ControlProps>(child)) {
    const childProps = child.props;
    control = cloneElement(child as ReactElement<ControlProps>, {
      id,
      'aria-describedby':
        childProps['aria-describedby'] ?? describedBy,
      'aria-invalid': Boolean(error || invalid) || undefined,
    });
  }

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-semibold text-fg">
        {label}
        {required ? (
          <span className="ml-1 text-danger" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {control}
      {hint ? (
        <p id={hintId} className="text-xs text-fg-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-[13px] font-medium text-danger"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
