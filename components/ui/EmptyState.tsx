import type { ReactNode } from 'react';
import { SearchX } from 'lucide-react';

export interface EmptyStateProps {
  /** Must come from an existing translation key (e.g. `library.emptyState`,
   * `publicExtras.emptyReviews`). The component never invents copy. */
  title: string;
  description?: string;
  action?: ReactNode;
  /** Icon node; defaults to the SearchX lucide icon. */
  icon?: ReactNode;
}

/**
 * Presentational empty-collection state (M4.4). Server-compatible:
 * no state, no interactivity. Renders ONLY when the caller decides
 * the collection is empty.
 */
export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-bg-subtle px-6 py-[var(--kmb-section-py)] text-center"
    >
      {icon ? (
        <div className="flex h-12 w-12 items-center justify-center text-fg-muted">{icon}</div>
      ) : (
        <div className="flex h-12 w-12 items-center justify-center text-fg-muted">
          <SearchX className="h-6 w-6" aria-hidden="true" />
        </div>
      )}
      <h3 className="mt-4 text-lg font-bold text-fg">{title}</h3>
      {description ? (
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-fg-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
