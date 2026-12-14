import { Check } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { OpenModalButton } from '@/components/public/OpenModalButton';
import { cn } from '@/components/ui/cn';

export interface TariffCardProps {
  name: string;
  description?: string;
  priceNote: string;
  included: string[];
  isPopular: boolean;
  popularLabel: string;
  ctaLabel: string;
  sourcePage: string;
  className?: string;
}

/**
 * Tariff preview card (plan 19.7): `data-testid="tariff-card"` (contract),
 * `h3` title, popular badge + ring, modal CTA. Prices come from the DB.
 */
export function TariffCard({
  name,
  description,
  priceNote,
  included,
  isPopular,
  popularLabel,
  ctaLabel,
  sourcePage,
  className,
}: TariffCardProps) {
  return (
    <article
      data-testid="tariff-card"
      className={cn(
        'relative flex flex-col rounded-kmb-lg bg-white p-6 shadow-kmb-sm transition-shadow duration-[200ms] hover:shadow-kmb-md',
        isPopular ? 'border-2 border-action ring-2 ring-action/20' : 'border border-border',
        className
      )}
    >
      {isPopular ? (
        <Badge tone="action" className="mb-3 w-fit">
          ★ {popularLabel}
        </Badge>
      ) : null}

      <h3 className="text-xl font-bold text-fg">{name}</h3>
      {description ? (
        <p className="mt-2 text-sm text-fg-muted">{description}</p>
      ) : null}

      <div className="mt-4 rounded-kmb-sm bg-action-subtle px-3.5 py-2.5 text-xs font-semibold text-action-hover">
        {priceNote}
      </div>

      <ul className="mt-5 flex-1 space-y-2.5 text-sm text-fg">
        {included.map((item, i) => (
          <li key={i} className="flex items-start gap-2">
            <Check
              className="mt-0.5 h-4 w-4 shrink-0 text-[color:var(--kmb-color-success)]"
              aria-hidden="true"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6 pt-2">
        <OpenModalButton
          label={ctaLabel}
          sourcePage={sourcePage}
          tariffName={name}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-kmb-sm bg-action px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-[120ms] hover:bg-action-hover focus-visible:outline-none focus-visible:shadow-[var(--kmb-focus-ring)]"
        />
      </div>
    </article>
  );
}
