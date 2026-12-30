'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Star } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { ImageLightbox } from '@/components/public/ImageLightbox';
import type { SerializedReviewItem } from '@/components/public/ReviewsCatalog';

interface FeaturedReviewProps {
  /** Serialized (sanitized) review — anonymity guard is applied by the caller. */
  review: SerializedReviewItem;
  /** Localized rating phrase, e.g. "4 out of 5 stars" (from `reviews.ratingLabel`). */
  ratingLabel: string;
  /** Optional localized label for the result image alt/lightbox title. */
  imagesLabel?: string;
}

/**
 * Featured homepage review (plan M3.9 §19.7): wide card above the 3-grid —
 * quote left, result image right on `lg`, stacked below. `data-testid="featured-review"`;
 * the image area carries `data-testid="review-image"` (lightbox trigger only
 * when a real result image exists). CTA-free by contract.
 * Anonymity: `isAnonymous` forces the localized anonymous label — the raw
 * `patientName` is never serialized into this component's props.
 */
export function FeaturedReview({ review, ratingLabel, imagesLabel }: FeaturedReviewProps) {
  const t = useTranslations('reviews');
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  // Same double-guard as the catalog: raw patient name can never reach the DOM.
  const nameLabel = review.isAnonymous ? t('anonymousPatient') : review.displayName;
  const initial = nameLabel.trim().charAt(0).toUpperCase() || '•';
  const firstImage = review.resultImages[0];
  const imageAlt = imagesLabel || review.directionLabel;

  return (
    <article
      data-testid="featured-review"
      className="overflow-hidden rounded-kmb-lg border border-border bg-white shadow-kmb-lg"
    >
      <div className="lg:grid lg:grid-cols-2">
        {/* Quote side */}
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div
              className="flex items-center gap-0.5"
              role="img"
              aria-label={ratingLabel}
            >
              {Array.from({ length: 5 }, (_, idx) => (
                <Star
                  key={idx}
                  aria-hidden="true"
                  className={`h-5 w-5 ${
                    idx < review.rating ? 'fill-amber-400 text-amber-400' : 'text-border'
                  }`}
                />
              ))}
            </div>

            <blockquote className="mt-4 text-body-lg leading-relaxed text-fg">
              <span aria-hidden="true" className="text-3xl font-bold text-action/40">“</span>
              <span className="line-clamp-4 lg:line-clamp-6">{review.reviewText}</span>
            </blockquote>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-4">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-subtle text-sm font-bold text-action"
              >
                {initial}
              </span>
              <div>
                <h3 className="text-sm font-semibold text-fg">{nameLabel}</h3>
                {review.directionLabel ? (
                  <p className="text-xs text-fg-muted">{review.directionLabel}</p>
                ) : null}
              </div>
            </div>
            <div className="text-right text-xs text-fg-muted">
              <span>{review.countryLabel}</span>
              {review.reviewDateLabel ? <p>{review.reviewDateLabel}</p> : null}
            </div>
          </div>
        </div>

        {/* Image side — edge-to-edge media (real result image) or initials fallback */}
        <div
          data-testid="review-image"
          className="relative min-h-[220px] bg-bg-subtle sm:min-h-[280px] lg:min-h-0"
        >
          {firstImage ? (
            <button
              type="button"
              onClick={() => setLightbox({ src: firstImage, alt: imageAlt })}
              className="group absolute inset-0 cursor-zoom-in"
              aria-label={imageAlt}
            >
              <Image
                src={firstImage}
                alt={imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-[320ms] ease-[var(--kmb-ease-out)] group-hover:scale-[1.03]"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,59,92,0)_70%,rgba(11,59,92,0.25))]"
              />
            </button>
          ) : (
            <div
              aria-hidden="true"
              className="flex h-full min-h-[220px] w-full items-center justify-center sm:min-h-[280px] lg:min-h-0"
            >
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-accent-subtle text-2xl font-bold text-accent">
                {initial}
              </span>
            </div>
          )}
        </div>
      </div>

      <ImageLightbox
        src={lightbox?.src ?? null}
        alt={lightbox?.alt}
        onClose={() => setLightbox(null)}
      />
    </article>
  );
}
