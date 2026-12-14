import Image from 'next/image';
import { ArrowRight, Calendar, Play } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { cn } from '@/components/ui/cn';

export interface ArticleCardProps {
  slug: string;
  title: string;
  excerpt: string;
  coverImage?: string | null;
  categoryLabel: string;
  dateLabel?: string;
  isVideo: boolean;
  readLabel: string;
  className?: string;
}

/**
 * Library article card (plan 19.7): whole-card `Link`, 16:9 image,
 * category chip, `formatLocalizedDate` date (from the caller).
 */
export function ArticleCard({
  slug,
  title,
  excerpt,
  coverImage,
  categoryLabel,
  dateLabel,
  isVideo,
  readLabel,
  className,
}: ArticleCardProps) {
  const coverSrc = coverImage || '/images/library/checkup-guide.webp';
  return (
    <Link
      href={`/library/${slug}`}
      className={cn(
        'group flex flex-col overflow-hidden rounded-kmb-lg border border-border bg-white shadow-kmb-sm transition-[border-color,box-shadow] duration-[200ms] ease-[var(--kmb-ease)] hover:border-action/40 hover:shadow-kmb-md',
        className
      )}
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-bg-subtle">
        <Image
          src={coverSrc}
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-[320ms] ease-[var(--kmb-ease-out)] group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 rounded-kmb-xs bg-white/95 px-3 py-1 text-xs font-semibold text-action-hover">
          {categoryLabel}
        </span>
        {isVideo ? (
          <span className="absolute inset-0 flex items-center justify-center bg-black/20">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-action-hover shadow-kmb-md">
              <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
            </span>
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-lg font-bold text-fg group-hover:text-action-hover">
          {title}
        </h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm text-fg-muted">{excerpt}</p>
        <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-fg-muted">
          {dateLabel ? (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dateLabel}</span>
            </span>
          ) : (
            <span />
          )}
          <span className="inline-flex items-center gap-1 font-semibold text-action-hover">
            <span>{readLabel}</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-[120ms] group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}
