import { forwardRef, type InputHTMLAttributes } from 'react';
import { controlClasses } from './controlStyles';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Switches the control to its error state (`aria-invalid` is set by `Field`). */
  error?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { error = false, className, ...rest },
  ref
) {
  return (
    <input
      ref={ref}
      className={controlClasses(error, className)}
      {...rest}
    />
  );
});
