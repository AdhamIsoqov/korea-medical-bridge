import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { cn } from '@/components/ui/cn';

export interface DirectionCardProps {
  slug: string;
  title: string;
  description: string;
  coverImage?: string | null;
  detailsLabel: string;
  /** Localized "View all" style label is not needed on the card itself. */
  className?: string;
}

/**
 * Whole-card link to a direction detail page (plan 19.7):
 * `::after` overlay keeps inner content non-interactive, image 16:10.
 */
export function DirectionCard({
  slug,
  title,
  description,
  coverImage,
  detailsLabel,
  className,
}: DirectionCardProps) {
  const coverSrc = coverImage || '/images/directions/check-up.webp';
  return (
    <article
      data-testid="direction-card"
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-kmb-lg border border-border bg-white shadow-kmb-sm transition-[border-color,box-shadow] duration-[200ms] ease-[var(--kmb-ease)] hover:border-action/40 hover:shadow-kmb-md',
        className
      )}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-bg-subtle">
        <Image
          src={coverSrc}
          alt={title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-[320ms] ease-[var(--kmb-ease-out)] group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold text-fg">{title}</h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-fg-muted">
          {description}
        </p>
        {/* Reference geometry: label + arrow anchored bottom-right of the
            card body; the whole-card link overlay stays the only nav target. */}
        <span className="mt-4 inline-flex min-h-11 w-full items-center justify-end gap-1.5 pt-2 text-sm font-semibold text-action-hover">
          <span className="relative z-10">{detailsLabel}</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-[120ms] group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
      {/* Whole-card link overlay; inner content stays non-interactive */}
      <Link
        href={`/directions/${slug}`}
        aria-label={title}
        className="absolute inset-0 rounded-kmb-lg focus-visible:outline-none focus-visible:shadow-[var(--kmb-focus-ring)]"
      />
    </article>
  );
}
