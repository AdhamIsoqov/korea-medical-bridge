import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { prisma } from '@/lib/prisma';
import {
  formatLocalizedDate,
  getLocalizedField,
  isValidLocale,
  type Locale,
} from '@/lib/i18n-helpers';
import { getYouTubeNoCookieUrl } from '@/lib/sanitize';
import { parseStringArray } from '@/lib/serializers';
import { buildPageMetadata } from '@/lib/seo';
import {
  ReviewsCatalog,
  type SerializedReviewItem,
} from '@/components/public/ReviewsCatalog';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isValidLocale(lang)) return {};
  const ts = await getTranslations({ locale: lang, namespace: 'seo' });
  return buildPageMetadata({
    lang,
    path: '/reviews',
    title: ts('reviewsTitle'),
    description: ts('reviewsDesc'),
    ogType: 'website',
  });
}

export default async function ReviewsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) {
    notFound();
  }

  setRequestLocale(lang);

  const [t, tc, reviews, directions] = await Promise.all([
    getTranslations('reviews'),
    getTranslations('common'),
    prisma.review.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: 'asc' }, { reviewDate: 'desc' }],
    }),
    prisma.direction.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    }),
  ]);

  const directionLabels: Record<string, string> = {};
  for (const dir of directions) {
    directionLabels[dir.slug] = getLocalizedField(dir, 'name', lang);
  }

  const serializedReviews: SerializedReviewItem[] = reviews.map((rev) => {
    const dirLabel =
      directionLabels[rev.directionSlug] ||
      (tc.has(`directions.${rev.directionSlug}`)
        ? tc(`directions.${rev.directionSlug}`)
        : rev.directionSlug);

    return {
      id: rev.id,
      // Strict privacy protection: never serialize raw patientName when isAnonymous is true
      displayName: rev.isAnonymous ? '' : rev.patientName,
      isAnonymous: rev.isAnonymous,
      country: rev.country,
      rating: rev.rating,
      directionSlug: rev.directionSlug,
      directionLabel: dirLabel,
      resultImages: parseStringArray(rev.resultImages),
      videoEmbedUrl: getYouTubeNoCookieUrl(rev.videoUrl),
      reviewDateIso: rev.reviewDate.toISOString(),
      reviewDateLabel: formatLocalizedDate(rev.reviewDate, lang as Locale, {
        monthOnly: true,
      }),
      reviewText: getLocalizedField(rev, 'reviewText', lang),
      sortOrder: rev.sortOrder,
    };
  });

  return (
    <main id="main" className="flex-1">
      <section className="bg-gradient-to-br from-[#1D4ED8] to-[#0284C7] py-12 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold sm:text-4xl">{t('title')}</h1>
          <p className="mt-3 max-w-3xl text-base text-sky-100 sm:text-lg">
            {t('subtitle')}
          </p>
        </div>
      </section>

      <section className="bg-[#F0F9FF] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ReviewsCatalog
            reviews={serializedReviews}
            directionLabels={directionLabels}
          />
        </div>
      </section>
    </main>
  );
}
