import type { HTMLAttributes } from 'react';
import { cn } from './cn';

export interface ProseProps extends HTMLAttributes<HTMLDivElement> {
  /** Pre-sanitized HTML (sanitize via `lib/sanitize.ts` upstream). */
  html: string;
}

/** Typography-content container for DB-driven rich text (plan 7.3/7.5). */
export function Prose({ html, className, ...rest }: ProseProps) {
  return (
    <div
      className={cn(
        'prose prose-slate max-w-[68ch]',
        'prose-headings:font-semibold prose-headings:text-fg prose-headings:text-balance',
        'prose-a:text-action-hover prose-a:font-medium',
        className
      )}
      dangerouslySetInnerHTML={{ __html: html }}
      {...rest}
    />
  );
}
