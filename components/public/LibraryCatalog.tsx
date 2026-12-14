'use client';

import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { Search, Play, Clock, Calendar, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { EmptyState } from '@/components/ui/EmptyState';

export interface SerializedArticleCard {
  id: number;
  slug: string;
  category: string;
  coverImage: string;
  hasVideo: boolean;
  title: string;
  excerpt: string;
  searchText: string;
  publishedAtLabel: string;
  readTimeMinutes: number;
}

interface LibraryCatalogProps {
  articles: SerializedArticleCard[];
  initialCategory?: string;
  initialQuery?: string;
}

const CATEGORIES = ['all', 'article', 'advice', 'video', 'travel-guide'] as const;
const PAGE_SIZE = 9;

export function LibraryCatalog({
  articles,
  initialCategory = 'all',
  initialQuery = '',
}: LibraryCatalogProps) {
  const t = useTranslations('library');
  const tc = useTranslations('common');
  const te = useTranslations('publicExtras');

  const validInitialCat = (CATEGORIES as readonly string[]).includes(initialCategory)
    ? initialCategory
    : 'all';

  const [category, setCategory] = useState<string>(validInitialCat);
  const [query, setQuery] = useState<string>(initialQuery);
  const [page, setPage] = useState<number>(1);

  const handleCategoryChange = (nextCat: string) => {
    setCategory(nextCat);
    setPage(1);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (nextCat === 'all') {
        url.searchParams.delete('category');
      } else {
        url.searchParams.set('category', nextCat);
      }
      window.history.replaceState(null, '', url.toString());
    }
  };

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    setPage(1);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((art) => {
      if (category !== 'all' && art.category !== category) {
        return false;
      }
      if (!q) return true;
      return (
        art.title.toLowerCase().includes(q) ||
        art.excerpt.toLowerCase().includes(q) ||
        art.searchText.toLowerCase().includes(q)
      );
    });
  }, [articles, category, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  /* §11.2 "Load more" row: cards that appear as a RESULT of pagination
     navigation fade in (opacity 0→1, 200ms). WAAPI (Element.animate) — no
     keyframes anywhere. navKindRef is set ONLY by the pagination buttons,
     so category/search/URL-sync/initial renders never animate. Old cards
     (ids already rendered) are skipped — only NEW ids animate. */
  const gridRef = useRef<HTMLDivElement | null>(null);
  const renderedIdsRef = useRef<Set<number>>(new Set());
  const navKindRef = useRef<'paginate' | null>(null);

  const navigateToPage = React.useCallback((next: number) => {
    navKindRef.current = 'paginate';
    setPage(next);
  }, []);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll<HTMLElement>('[data-art-id]'));
    if (navKindRef.current === 'paginate') {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduced) {
        const easing =
          getComputedStyle(document.documentElement).getPropertyValue('--kmb-ease-out').trim() || 'ease-out';
        cards.forEach((el) => {
          const id = Number(el.getAttribute('data-art-id'));
          if (!renderedIdsRef.current.has(id)) {
            el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing });
          }
        });
      }
    }
    /* Accumulate known ids (union) so returning to a previously seen page
       never re-animates its cards. */
    renderedIdsRef.current = new Set([
      ...renderedIdsRef.current,
      ...cards.map((el) => Number(el.getAttribute('data-art-id'))),
    ]);
    navKindRef.current = null;
  }, [paginated]);

  const getCategoryLabel = (cat: string) => {
    if (cat === 'article' || cat === 'advice' || cat === 'video' || cat === 'travel-guide') {
      return t(`categories.${cat}`);
    }
    return t('categories.article');
  };

  return (
    <div className="space-y-8">
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('title')}>
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleCategoryChange(cat)}
                className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1D4ED8] text-white shadow-xs'
                    : 'bg-slate-100 text-[#1E293B] hover:bg-sky-50 hover:text-[#1D4ED8]'
                }`}
              >
                {t(`categories.${cat}`)}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder={t('searchPlaceholder')}
            aria-label={t('searchPlaceholder')}
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 text-sm text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
          />
        </div>
      </div>

      {/* Results */}
      {/* A6: announce the result count to assistive tech on every filter/search change.
          Sibling of the grid (never wrapping it) so cards are not re-announced. */}
      <p aria-live="polite" aria-atomic="true" role="status" className="sr-only">
        {filtered.length}
      </p>
      {paginated.length === 0 ? (
        <EmptyState title={t('emptyState')} />
      ) : (
        <div ref={gridRef} className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {paginated.map((art) => (
            <Link
              key={art.id}
              data-art-id={art.id}
              href={`/library/${art.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:border-sky-300 hover:shadow-md"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                <Image
                  src={art.coverImage || '/images/library/checkup-guide.webp'}
                  alt={art.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#1D4ED8] shadow-xs">
                  {getCategoryLabel(art.category)}
                </span>
                {art.hasVideo ? (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/20">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-[#1D4ED8] shadow-md">
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </span>
                  </span>
                ) : null}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h2 className="line-clamp-2 text-lg font-bold text-[#1E293B] group-hover:text-[#1D4ED8] transition-colors">
                  {art.title}
                </h2>
                <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-[#64748B]">
                  {art.excerpt}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-[#64748B]">
                  <div className="flex items-center gap-3">
                    {art.publishedAtLabel ? (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{art.publishedAtLabel}</span>
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{tc('minutesRead', { count: art.readTimeMinutes })}</span>
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8]">
                    <span>{t('readBtn')}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 ? (
        <nav
          aria-label="Pagination"
          className="flex flex-wrap items-center justify-center gap-2 pt-2"
        >
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => navigateToPage(Math.max(1, safePage - 1))}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-[#1E293B] hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>{te('prevPage')}</span>
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => navigateToPage(num)}
              aria-current={num === safePage ? 'page' : undefined}
              className={`min-h-[44px] min-w-[44px] rounded-lg px-3 text-sm font-semibold transition-colors cursor-pointer ${
                num === safePage
                  ? 'bg-[#1D4ED8] text-white'
                  : 'border border-slate-200 bg-white text-[#1E293B] hover:bg-slate-50'
              }`}
            >
              {num}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => navigateToPage(Math.min(totalPages, safePage + 1))}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-[#1E293B] hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <span>{te('nextPage')}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </nav>
      ) : null}
    </div>
  );
}
