import type { Metadata } from 'next';
import {
  ShieldCheck,
  Building2,
  Languages,
  Clock,
  PlaneLanding,
  Lock,
  CalendarCheck,
  ClipboardList,
  PlaneTakeoff,
  HeartHandshake,
  ArrowRight,
} from 'lucide-react';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { prisma } from '@/lib/prisma';
import {
  formatLocalizedDate,
  getLocalizedField,
  isValidLocale,
  type Locale,
} from '@/lib/i18n-helpers';
import { getSiteSettingsSafe } from '@/lib/site-settings';
import { parseFaqs, parseStringArray, type StatItem } from '@/lib/serializers';
import type { SerializedReviewItem } from '@/components/public/ReviewsCatalog';
import { sanitizePlainText, getYouTubeNoCookieUrl } from '@/lib/sanitize';
import { buildPageMetadata, getSiteBaseUrl, toAbsoluteUrl } from '@/lib/seo';
import { JsonLd } from '@/components/seo/JsonLd';
import { Container } from '@/components/ui/Container';
import { StatsBand } from '@/components/ui/StatsBand';
import { PageHero } from '@/components/sections/PageHero';
import { FeatureGrid } from '@/components/sections/FeatureGrid';
import { ProcessTimeline } from '@/components/sections/ProcessTimeline';
import { CtaBand } from '@/components/sections/CtaBand';
import { FaqSection } from '@/components/sections/FaqSection';
import { DirectionCard } from '@/components/cards/DirectionCard';
import { TariffCard } from '@/components/cards/TariffCard';
import { ReviewCard } from '@/components/cards/ReviewCard';
import { FeaturedReview } from '@/components/cards/FeaturedReview';
import { ArticleCard } from '@/components/cards/ArticleCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { HomeHeroActions } from '@/components/public/HomeHeroActions';
import { TreatmentFinder } from '@/components/public/TreatmentFinder';
import { ClinicsMarquee } from '@/components/public/ClinicsMarquee';
import { LeadForm } from '@/components/forms/LeadForm';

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
    path: '',
    title: ts('homeTitle'),
    description: ts('homeDesc'),
    ogType: 'website',
  });
}

const ADVANTAGE_ICONS = [
  ShieldCheck,
  Building2,
  Languages,
  Clock,
  PlaneLanding,
  Lock,
] as const;

const JOURNEY_ICONS = [
  'clipboard-list',
  'calendar',
  'plane',
  'languages',
  'handshake',
] as const;

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) {
    notFound();
  }

  setRequestLocale(lang);

  const [t, td, tt, tr, tl, tc, te, settings, directions, tariffs, clinics, reviews, articles] =
    await Promise.all([
      getTranslations('home'),
      getTranslations('directions'),
      getTranslations('tariffs'),
      getTranslations('reviews'),
      getTranslations('library'),
      getTranslations('common'),
      getTranslations('publicExtras'),
      getSiteSettingsSafe(),
      prisma.direction.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.tariff.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
        take: 3,
      }),
      prisma.clinic.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.review.findMany({
        where: { isPublished: true },
        orderBy: [{ sortOrder: 'asc' }, { reviewDate: 'desc' }],
        take: 4,
      }),
      prisma.article.findMany({
        where: { isPublished: true },
        orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        take: 3,
      }),
    ]);

  const directionNameMap = new Map<string, string>();
  for (const dir of directions) {
    directionNameMap.set(dir.slug, getLocalizedField(dir, 'name', lang));
  }

  // Reviews serialization (plan M3.9): same sanitized shape as the reviews
  // catalog. Privacy guard — raw patientName never leaves the server when
  // isAnonymous is true; displayName carries the localized anonymous label.
  const serializedReviews: SerializedReviewItem[] = reviews.map((rev) => {
    const dirLabel =
      directionNameMap.get(rev.directionSlug) ||
      (tc.has(`directions.${rev.directionSlug}`)
        ? tc(`directions.${rev.directionSlug}`)
        : rev.directionSlug);

    return {
      id: rev.id,
      displayName: rev.isAnonymous ? tr('anonymousPatient') : rev.patientName,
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

  // Featured = first review; grid = the rest (max 3). Never duplicated.
  const [featured, ...gridReviews] = serializedReviews;

  // FAQ content source (plan M3.12): aggregate of real, admin-managed
  // Direction.faqs — first 5 unique items, localized. Nothing invented.
  const faqItems = (() => {
    const seen = new Set<string>();
    const result: { question: string; answer: string }[] = [];
    for (const dir of directions) {
      for (const item of parseFaqs(dir.faqs)) {
        const question = item[`question_${lang}`];
        const answer = item[`answer_${lang}`];
        if (!question?.trim() || !answer?.trim()) continue;
        const dedupeKey = item.question_uz || question;
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);
        result.push({ question, answer });
        if (result.length >= 5) return result;
      }
    }
    return result;
  })();

  const baseUrl = getSiteBaseUrl();
  const localizedAddress =
    settings[`address_${lang}` as keyof typeof settings]?.toString() || settings.address_uz;

  const medicalOrgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MedicalOrganization',
    name: 'K-Travel Agency | Korea Medical Bridge (KMB)',
    url: `${baseUrl}/${lang}`,
    logo: toAbsoluteUrl(settings.logo || '/images/logo-dark.svg'),
    telephone: settings.office_phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: localizedAddress,
      addressLocality: 'Yeoju-si',
      addressRegion: 'Gyeonggi-do',
      addressCountry: 'KR',
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: settings.mobile_phone,
        contactType: 'customer service',
        availableLanguage: ['uz', 'ru', 'en', 'ko'],
      },
    ],
  };

  const stats = (settings.stats ?? []) as StatItem[];

  return (
    <>
      <JsonLd data={medicalOrgJsonLd} />
      <main id="main" className="flex-1">

        {/* 1. Hero (M3.1, plan 19.4 tone="primary"). Reference composition
            (index.html): dominant brand block left + narrow weighted sidebar
            right (≈75:25) carrying the trust numbers from admin-managed
            `settings.stats`. Consultation CTA appears exactly once (left). */}
        <PageHero
          tone="primary"
          eyebrow={t('heroBadge')}
          title={t('heroTitle')}
          description={t('heroSubtitle')}
          actions={<HomeHeroActions />}
          wide
          imageRight={
            <aside
              aria-label={t('advantagesTitle')}
              className="order-first lg:order-none"
            >
              {/* Trust tile — one DB stat per line, vertical column of
                  hairline-separated cards (reference: stacked right tiles). */}
              {stats.slice(0, 3).map((stat, i) => {
                const statLabel = stat[`label_${lang}`] || stat.label_uz;
                return (
                  <div
                    key={`${stat.value}-${i}`}
                    className="rounded-kmb-lg border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-xs"
                  >
                    <span className="text-h3 font-bold tracking-[var(--kmb-tracking-tight)] text-white">
                      {stat.value}
                    </span>{' '}
                    <span className="text-sm text-white/90">{statLabel}</span>
                  </div>
                );
              })}
            </aside>
          }
          className="min-h-[60vh] border-b border-white/10 lg:min-h-[75vh]"
        />

        {/* 2. Stats band (M3.2 — admin-managed settings.stats). One stat per
            column; the sidebar shows the same data compactly on `lg`. */}
        <Container className="bg-bg py-8 sm:py-10">
          <StatsBand stats={stats} label={lang as Locale} />
        </Container>

        {/* 3. Advantages (M3.3) */}
        <section className="bg-white py-[var(--kmb-section-py)]">
          <Container>
            <SectionHeading
              eyebrow={te('advantagesBadge')}
              title={t('advantagesTitle')}
              className="mb-10 max-w-2xl"
            />
            <FeatureGrid
              items={([1, 2, 3, 4, 5, 6] as const).map((idx, i) => ({
                icon: ADVANTAGE_ICONS[i] ?? ShieldCheck,
                title: t(`advantages.${idx}.title`),
                description: t(`advantages.${idx}.desc`),
              }))}
            />
          </Container>
        </section>

        {/* 4+5. Treatment finder + directions grid (M3.5, M3.4) */}
        <section id="directions" className="bg-bg-subtle py-[var(--kmb-section-py)]">
          <Container>
            <TreatmentFinder />

            <SectionHeading
              title={t('directionsTitle')}
              className="mb-8"
              action={
                <Link
                  href="/directions"
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-action-hover hover:text-primary"
                >
                  <span>{tc('viewAll')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              }
            />

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {directions.map((dir) => (
                <DirectionCard
                  key={dir.id}
                  slug={dir.slug}
                  title={getLocalizedField(dir, 'name', lang)}
                  description={getLocalizedField(dir, 'shortDesc', lang)}
                  coverImage={dir.coverImage}
                  detailsLabel={td('detailsBtn')}
                />
              ))}
            </div>
          </Container>
        </section>

        {/* 6. Patient Journey (M3.6 — KMB brand element, plan 19.6) */}
        <section className="bg-white py-[var(--kmb-section-py)]">
          <Container>
            <SectionHeading
              eyebrow={te('processBadge')}
              title={t('processTitle')}
              className="mb-10 max-w-2xl"
            />
            <div className="max-w-2xl">
              <ProcessTimeline
                stepLabel={t('stepLabel')}
                steps={([1, 2, 3, 4, 5] as const).map((stepNum, i) => ({
                  icon: JOURNEY_ICONS[i] ?? 'calendar',
                  title: t(`steps.${stepNum}.title`),
                  description: t(`steps.${stepNum}.desc`),
                }))}
              />
            </div>
          </Container>
        </section>

        {/* 7. Tariffs preview (M3.7 — tariff-card testid preserved) */}
        <section className="bg-bg-subtle py-[var(--kmb-section-py)]">
          <Container>
            <SectionHeading
              title={t('tariffsTitle')}
              description={t('tariffsPriceNote')}
              className="mb-8"
              action={
                <Link
                  href="/tariffs"
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-action-hover hover:text-primary"
                >
                  <span>{t('tariffsViewAll')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              }
            />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {tariffs.map((tariff) => (
                <TariffCard
                  key={tariff.id}
                  name={getLocalizedField(tariff, 'name', lang)}
                  description={getLocalizedField(tariff, 'desc', lang)}
                  priceNote={
                    getLocalizedField(tariff, 'priceNote', lang) ||
                    tt('defaultPriceNote')
                  }
                  included={parseStringArray(
                    getLocalizedField(tariff, 'included', lang)
                  ).slice(0, 6)}
                  isPopular={tariff.isPopular}
                  popularLabel={tt('popularBadge')}
                  ctaLabel={t('tariffsCalcBtn')}
                  sourcePage="home-tariffs"
                />
              ))}
            </div>
          </Container>
        </section>

        {/* 8. Partner clinics marquee (M3.8) */}
        <section className="bg-white py-[var(--kmb-section-py)]">
          <Container>
            <SectionHeading
              title={t('clinicsTitle')}
              className="mb-6"
              action={
                <Link
                  href="/partners"
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-action-hover hover:text-primary"
                >
                  <span>{tc('learnMore')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              }
            />
          </Container>
          <ClinicsMarquee
            clinics={clinics.map((c) => ({
              id: c.id,
              name: c.name,
              logo: c.logo,
              city: getLocalizedField(c, 'city', lang),
            }))}
          />
        </section>

        {/* 9. Patient reviews (M3.9 — featured + 3-grid, distinct records) */}
        <section className="bg-bg-subtle py-[var(--kmb-section-py)]">
          <Container>
            <SectionHeading
              title={t('reviewsTitle')}
              className="mb-8"
              action={
                <Link
                  href="/reviews"
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-action-hover hover:text-primary"
                >
                  <span>{t('reviewsViewAll')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              }
            />

            {featured ? (
              <div className="mb-6">
                <FeaturedReview
                  review={featured}
                  ratingLabel={tr('ratingLabel', { rating: featured.rating })}
                />
              </div>
            ) : null}

            {gridReviews.length ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {gridReviews.map((rev) => {
                  const excerpt =
                    rev.reviewText.length > 150
                      ? `${rev.reviewText.slice(0, 150).trimEnd()}...`
                      : rev.reviewText;

                  return (
                    <ReviewCard
                      key={rev.id}
                      name={rev.displayName}
                      country={rev.country}
                      directionLabel={rev.directionLabel}
                      excerpt={excerpt}
                      rating={rev.rating}
                    />
                  );
                })}
              </div>
            ) : null}
          </Container>
        </section>

        {/* 10. Medical library (M3.10) */}
        <section className="bg-white py-[var(--kmb-section-py)]">
          <Container>
            <SectionHeading
              title={t('libraryTitle')}
              className="mb-8"
              action={
                <Link
                  href="/library"
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-action-hover hover:text-primary"
                >
                  <span>{t('libraryViewAll')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              }
            />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {articles.map((art) => {
                const title = getLocalizedField(art, 'title', lang);
                const plain = sanitizePlainText(getLocalizedField(art, 'body', lang));
                const excerpt =
                  plain.length > 100
                    ? `${plain.slice(0, 100).trimEnd()}...`
                    : plain;
                const dateLabel = art.publishedAt
                  ? formatLocalizedDate(art.publishedAt, lang as Locale)
                  : undefined;
                const catKey =
                  art.category === 'advice' ||
                  art.category === 'video' ||
                  art.category === 'travel-guide'
                    ? art.category
                    : 'article';

                return (
                  <ArticleCard
                    key={art.id}
                    slug={art.slug}
                    title={title}
                    excerpt={excerpt}
                    coverImage={art.coverImage}
                    categoryLabel={tl(`categories.${catKey}`)}
                    dateLabel={dateLabel}
                    isVideo={art.category === 'video' || Boolean(art.youtubeUrl)}
                    readLabel={tl('readBtn')}
                  />
                );
              })}
            </div>
          </Container>
        </section>

        {/* 11. CTA band + compact form (M3.11) */}
        <CtaBand
          title={t('quickFormTitle')}
          subtitle={t('quickFormSubtitle')}
          form={
            <LeadForm sourcePage="/" telegramUrl={settings.telegram_url} />
          }
        />

        {/* 12. FAQ (M3.12 — aggregate of Direction.faqs, hidden when empty) */}
        <FaqSection title={t('faqTitle')} items={faqItems} />
      </main>
    </>
  );
}
