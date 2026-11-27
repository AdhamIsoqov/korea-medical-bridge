'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import { Star, ShieldCheck, Globe, Stethoscope, MessageSquareQuote } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { CANONICAL_DIRECTION_SLUGS } from '@/lib/i18n-helpers';
import { ImageLightbox } from './ImageLightbox';
import { OpenModalButton } from './OpenModalButton';

export interface SerializedReviewItem {
  id: number;
  displayName: string;
  isAnonymous: boolean;
  country: string;
  rating: number;
  directionSlug: string;
  directionLabel: string;
  resultImages: string[];
  videoEmbedUrl: string | null;
  reviewDateIso: string;
  reviewDateLabel: string;
  reviewText: string;
  sortOrder: number;
}

interface ReviewsCatalogProps {
  reviews: SerializedReviewItem[];
  directionLabels: Record<string, string>;
}

const PAGE_SIZE = 10;

function getCountryFlag(country: string): string {
  const lower = country.toLowerCase();
  if (lower.includes('zbek') || lower.includes('узбе') || lower.includes('우즈')) return '🇺🇿';
  if (lower.includes('ross') || lower.includes('russ') || lower.includes('росс') || lower.includes('러시')) return '🇷🇺';
  if (lower.includes('qozog') || lower.includes('kazakh') || lower.includes('казах') || lower.includes('카자')) return '🇰🇿';
  if (lower.includes('qirg') || lower.includes('kyrgyz') || lower.includes('кырг') || lower.includes('키르')) return '🇰🇬';
  if (lower.includes('tojik') || lower.includes('tajik') || lower.includes('тадж') || lower.includes('타지')) return '🇹🇯';
  if (lower.includes('kore') || lower.includes('коре') || lower.includes('한국')) return '🇰🇷';
  return '🌍';
}

export function ReviewsCatalog({ reviews, directionLabels }: ReviewsCatalogProps) {
  const t = useTranslations('reviews');
  const tc = useTranslations('common');
  const te = useTranslations('publicExtras');

  const [selectedDirection, setSelectedDirection] = useState<string>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'highest' | 'lowest'>('newest');
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string } | null>(null);

  const stats = useMemo(() => {
    const total = reviews.length;
    const avg =
      total > 0
        ? (reviews.reduce((sum, r) => sum + (Number.isFinite(r.rating) ? r.rating : 5), 0) / total).toFixed(1)
        : '0.0';
    const countries = new Set(reviews.map((r) => r.country).filter(Boolean)).size;
    const directions = new Set(reviews.map((r) => r.directionSlug).filter(Boolean)).size;
    return { total, avg, countries, directions };
  }, [reviews]);

  const directionOptions = useMemo(() => {
    const slugs = new Set<string>([...CANONICAL_DIRECTION_SLUGS]);
    for (const r of reviews) {
      if (r.directionSlug) slugs.add(r.directionSlug);
    }
    return Array.from(slugs);
  }, [reviews]);

  const countryOptions = useMemo(() => {
    const set = new Set<string>();
    for (const r of reviews) {
      if (r.country) set.add(r.country);
    }
    return Array.from(set);
  }, [reviews]);

  const filtered = useMemo(() => {
    const list = reviews.filter((r) => {
      if (selectedDirection !== 'all' && r.directionSlug !== selectedDirection) return false;
      if (selectedCountry !== 'all' && r.country !== selectedCountry) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'highest') {
        if (b.rating !== a.rating) return b.rating - a.rating;
      } else if (sortBy === 'lowest') {
        if (a.rating !== b.rating) return a.rating - b.rating;
      }
      return new Date(b.reviewDateIso).getTime() - new Date(a.reviewDateIso).getTime();
    });
  }, [reviews, selectedDirection, selectedCountry, sortBy]);

  const visibleReviews = filtered.slice(0, visibleCount);

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-8">
      {/* Stats Summary */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-sky-100 bg-[#F0F9FF] p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#0284C7]">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span>{t('stats.avgRating')}</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#1E293B] sm:text-3xl">
            {stats.avg} / 5
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#64748B]">
            <MessageSquareQuote className="h-4 w-4 text-[#1D4ED8]" />
            <span>{t('stats.totalReviews')}</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#1E293B] sm:text-3xl">{stats.total}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#64748B]">
            <Globe className="h-4 w-4 text-[#059669]" />
            <span>{t('stats.countries')}</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#1E293B] sm:text-3xl">{stats.countries}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#64748B]">
            <Stethoscope className="h-4 w-4 text-[#1D4ED8]" />
            <span>{t('stats.directions')}</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#1E293B] sm:text-3xl">{stats.directions}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:grid-cols-3">
        <select
          aria-label={t('filters.allDirections')}
          value={selectedDirection}
          onChange={(e) => {
            setSelectedDirection(e.target.value);
            setVisibleCount(PAGE_SIZE);
          }}
          className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
        >
          <option value="all">{t('filters.allDirections')}</option>
          {directionOptions.map((slug) => (
            <option key={slug} value={slug}>
              {directionLabels[slug] || (tc.has(`directions.${slug}`) ? tc(`directions.${slug}`) : slug)}
            </option>
          ))}
        </select>

        <select
          aria-label={t('filters.allCountries')}
          value={selectedCountry}
          onChange={(e) => {
            setSelectedCountry(e.target.value);
            setVisibleCount(PAGE_SIZE);
          }}
          className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
        >
          <option value="all">{t('filters.allCountries')}</option>
          {countryOptions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          aria-label={t('filters.sortNewest')}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'newest' | 'highest' | 'lowest')}
          className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
        >
          <option value="newest">{t('filters.sortNewest')}</option>
          <option value="highest">{t('filters.sortHighest')}</option>
          <option value="lowest">{t('filters.sortLowest')}</option>
        </select>
      </div>

      {/* Reviews List */}
      {visibleReviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <p className="text-base font-medium text-[#64748B]">{te('emptyReviews')}</p>
        </div>
      ) : (
        <div className="space-y-5">
          {visibleReviews.map((review) => {
            const nameLabel = review.isAnonymous ? t('anonymousPatient') : review.displayName;
            const initial = nameLabel.trim().charAt(0).toUpperCase() || 'K';
            const isLong = review.reviewText.length > 200;
            const isExpanded = Boolean(expandedIds[review.id]);
            const displayedText =
              isLong && !isExpanded
                ? `${review.reviewText.slice(0, 200).trimEnd()}...`
                : review.reviewText;

            return (
              <article
                key={review.id}
                data-testid="review-card"
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F0F9FF] text-base font-bold text-[#1D4ED8]">
                      {initial}
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-[#1E293B]">{nameLabel}</h2>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                        <span className="inline-flex items-center gap-1">
                          <span>{getCountryFlag(review.country)}</span>
                          <span>{review.country}</span>
                        </span>
                        <span>·</span>
                        <span>{review.reviewDateLabel}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center rounded-full bg-[#F0F9FF] px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                      {review.directionLabel}
                    </span>
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`${review.rating} / 5`}
                    >
                      {Array.from({ length: 5 }, (_, idx) => (
                        <Star
                          key={idx}
                          className={`h-4 w-4 ${
                            idx < review.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-base leading-relaxed text-[#334155]">
                  {displayedText}
                </p>

                {isLong ? (
                  <button
                    type="button"
                    onClick={() => toggleExpand(review.id)}
                    className="mt-2 inline-flex min-h-[44px] items-center text-sm font-semibold text-[#1D4ED8] hover:text-[#0284C7] cursor-pointer"
                  >
                    {isExpanded ? t('showLess') : t('readFull')}
                  </button>
                ) : null}

                {/* Result Images */}
                {review.resultImages.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-3">
                    {review.resultImages.slice(0, 4).map((imgUrl, idx) => (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        data-testid="review-image"
                        onClick={() =>
                          setLightboxImage({
                            src: imgUrl,
                            alt: `${nameLabel} — ${idx + 1}`,
                          })
                        }
                        className="relative h-24 w-32 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 hover:border-[#1D4ED8] transition-colors cursor-pointer"
                      >
                        <Image
                          src={imgUrl}
                          alt={`${nameLabel} ${idx + 1}`}
                          fill
                          sizes="128px"
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>
                ) : null}

                {/* Privacy-Compliant YouTube-NoCookie Video */}
                {review.videoEmbedUrl ? (
                  <div className="mt-4 max-w-xl">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#0284C7]">
                      {t('videoReview')}
                    </p>
                    <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-black">
                      <iframe
                        src={review.videoEmbedUrl}
                        title={`${nameLabel} - ${t('videoReview')}`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        loading="lazy"
                        className="h-full w-full border-0"
                      />
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}

      {visibleCount < filtered.length ? (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#1D4ED8] bg-white px-6 py-2.5 text-sm font-semibold text-[#1D4ED8] hover:bg-[#F0F9FF] transition-colors cursor-pointer"
          >
            {tc('viewAll')} ({filtered.length - visibleCount}+)
          </button>
        </div>
      ) : null}

      {/* Medical Privacy Note */}
      <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-[#64748B]">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" />
        <p>{t('privacyNote')}</p>
      </div>

      {/* Bottom CTA */}
      <div className="rounded-2xl bg-gradient-to-r from-[#1D4ED8] to-[#0284C7] p-6 text-center text-white sm:p-8">
        <h2 className="text-xl font-bold sm:text-2xl">{t('ctaTitle')}</h2>
        <div className="mt-4">
          <OpenModalButton
            label={t('ctaBtn')}
            sourcePage="/reviews"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#059669] px-6 py-3 text-base font-semibold text-white hover:bg-[#047857] transition-colors cursor-pointer"
          />
        </div>
      </div>

      <ImageLightbox
        src={lightboxImage?.src ?? null}
        alt={lightboxImage?.alt}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  );
}
