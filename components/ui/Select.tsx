import { forwardRef, type SelectHTMLAttributes } from 'react';
import { controlClasses } from './controlStyles';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  /** Switches the control to its error state (`aria-invalid` is set by `Field`). */
  error?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { error = false, className, children, ...rest },
  ref
) {
  return (
    <select
      ref={ref}
      className={controlClasses(error, 'pr-8', className)}
      {...rest}
    >
      {children}
    </select>
  );
});
