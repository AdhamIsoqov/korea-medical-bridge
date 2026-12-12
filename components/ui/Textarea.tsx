import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { controlClasses } from './controlStyles';

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Switches the control to its error state (`aria-invalid` is set by `Field`). */
  error?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ error = false, className, ...rest }, ref) {
    return (
      <textarea
        ref={ref}
        className={controlClasses(error, 'min-h-24 resize-y', className)}
        {...rest}
      />
    );
  }
);
