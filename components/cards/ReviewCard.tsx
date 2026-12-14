import { Star } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

export interface ReviewCardProps {
  name: string;
  country: string;
  directionLabel: string;
  excerpt: string;
  rating: number;
}

/**
 * Patient review card (plan 19.7): `data-testid="review-card"` (contract),
 * `h3` name, star row with an accessible label. Note: this home variant does
 * not render the result image — the catalog's `review-image` lives in
 * `ReviewsCatalog`.
 */
export function ReviewCard({
  name,
  country,
  directionLabel,
  excerpt,
  rating,
}: ReviewCardProps) {
  const initial = name.trim().charAt(0).toUpperCase() || '•';

  return (
    <article
      data-testid="review-card"
      className="flex flex-col rounded-kmb-lg border border-border bg-white p-6 shadow-kmb-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <Badge tone="action">{directionLabel}</Badge>
        <div
          className="flex items-center gap-0.5"
          role="img"
          aria-label={`${rating}/5`}
        >
          {Array.from({ length: 5 }, (_, idx) => (
            <Star
              key={idx}
              aria-hidden="true"
              className={`h-4 w-4 ${
                idx < rating
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-border'
              }`}
            />
          ))}
        </div>
      </div>

      <p className="mt-4 flex-1 text-sm leading-relaxed text-fg">
        “{excerpt}”
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-subtle text-sm font-bold text-action"
          >
            {initial}
          </span>
          <h3 className="text-sm font-semibold text-fg">{name}</h3>
        </div>
        <span className="text-xs text-fg-muted">{country}</span>
      </div>
    </article>
  );
}
