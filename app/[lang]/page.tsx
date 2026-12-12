import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  ShieldCheck,
  ArrowRight,
  Building2,
  Handshake,
  Languages,
  PlaneLanding,
  Clock,
  Lock,
  Check,
  Star,
  Calendar,
  Play,
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import { prisma } from '@/lib/prisma';
import {
  formatLocalizedDate,
  getLocalizedField,
  isValidLocale,
  type Locale,
} from '@/lib/i18n-helpers';
import { getSiteSettingsSafe } from '@/lib/site-settings';
import { parseStringArray } from '@/lib/serializers';
import { sanitizePlainText } from '@/lib/sanitize';
import { buildPageMetadata, getSiteBaseUrl, toAbsoluteUrl } from '@/lib/seo';
import { JsonLd } from '@/components/seo/JsonLd';
import { HomeHeroActions } from '@/components/public/HomeHeroActions';
import { TreatmentFinder } from '@/components/public/TreatmentFinder';
import { ClinicsMarquee } from '@/components/public/ClinicsMarquee';
import { OpenModalButton } from '@/components/public/OpenModalButton';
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
        take: 3,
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

  return (
    <>
      <JsonLd data={medicalOrgJsonLd} />
      <main id="main" className="flex-1">

      {/* Blok 1: Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#1D4ED8] via-[#0369A1] to-[#0284C7] text-white min-h-[60vh] lg:min-h-[75vh] flex items-center">
        <Image
          src="/images/hero-bg.webp"
          alt="Korea Medical Bridge"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-20 mix-blend-luminosity"
        />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white backdrop-blur-xs">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" />
              <span>{t('heroBadge')}</span>
            </div>

            <h1 className="mt-5 text-3xl sm:text-4xl lg:text-[2.5rem] font-bold leading-tight tracking-tight">
              {t('heroTitle')}
            </h1>

            <p className="mt-4 text-base sm:text-lg leading-relaxed text-sky-50/95">
              {t('heroSubtitle')}
            </p>

            <HomeHeroActions />
          </div>
        </div>
      </section>

      {/* Blok 2: Advantages & Key Figures */}
      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <span className="inline-block rounded-full bg-[#F0F9FF] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              {te('advantagesBadge')}
            </span>
            <h2 className="mt-2 text-2xl sm:text-[2rem] font-bold text-[#1E293B]">
              {t('advantagesTitle')}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {([1, 2, 3, 4, 5, 6] as const).map((idx, arrayIndex) => {
              const Icon = ADVANTAGE_ICONS[arrayIndex] || Handshake;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-100 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0F9FF] text-[#1D4ED8]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#1E293B]">
                    {t(`advantages.${idx}.title`)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                    {t(`advantages.${idx}.desc`)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Blok 3: Treatment Finder + Medical Directions Grid */}
      <section id="directions" className="bg-[#F0F9FF] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <TreatmentFinder />

          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="text-2xl sm:text-[2rem] font-bold text-[#1E293B]">
              {t('directionsTitle')}
            </h2>
            <Link
              href="/directions"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0284C7]"
            >
              <span>{tc('viewAll')}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {directions.map((dir) => {
              const title = getLocalizedField(dir, 'name', lang);
              const rawShortDesc = getLocalizedField(dir, 'shortDesc', lang);
              const shortDesc =
                rawShortDesc.length > 60
                  ? `${rawShortDesc.slice(0, 58).trimEnd()}…`
                  : rawShortDesc;
              const coverSrc = dir.coverImage || '/images/directions/check-up.webp';

              return (
                <article
                  key={dir.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-xs transition-shadow hover:shadow-md"
                >
                  <div className="relative aspect-video w-full bg-slate-100">
                    <Image
                      src={coverSrc}
                      alt={title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-xl font-bold text-[#1E293B]">{title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-[#64748B] line-clamp-2">
                      {shortDesc}
                    </p>
                    <div className="mt-4 pt-2">
                      <Link
                        href={`/directions/${dir.slug}`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0284C7]"
                      >
                        <span>{td('detailsBtn')}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Blok 4: 5-Step Process */}
      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <span className="inline-block rounded-full bg-[#F0F9FF] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              {te('processBadge')}
            </span>
            <h2 className="mt-2 text-2xl sm:text-[2rem] font-bold text-[#1E293B]">
              {t('processTitle')}
            </h2>
          </div>

          <div className="relative grid grid-cols-1 gap-6 md:grid-cols-5">
            {([1, 2, 3, 4, 5] as const).map((stepNum) => (
              <div
                key={stepNum}
                className="relative flex flex-col items-start rounded-2xl border border-slate-100 bg-slate-50/70 p-5 md:items-center md:text-center"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1D4ED8] text-lg font-bold text-white shadow-sm">
                  {stepNum}
                </div>
                <h3 className="mt-4 text-base font-bold text-[#1E293B]">
                  {t(`steps.${stepNum}.title`)}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                  {t(`steps.${stepNum}.desc`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Blok 5: Tariffs Preview (Top 3) */}
      <section className="bg-[#F0F9FF] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl sm:text-[2rem] font-bold text-[#1E293B]">
                {t('tariffsTitle')}
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">{t('tariffsPriceNote')}</p>
            </div>
            <Link
              href="/tariffs"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0284C7]"
            >
              <span>{t('tariffsViewAll')}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {tariffs.map((tariff) => {
              const name = getLocalizedField(tariff, 'name', lang);
              const desc = getLocalizedField(tariff, 'desc', lang);
              const priceNote =
                getLocalizedField(tariff, 'priceNote', lang) || tt('defaultPriceNote');
              const rawIncluded = getLocalizedField(tariff, 'included', lang);
              const included = parseStringArray(rawIncluded).slice(0, 6);

              return (
                <article
                  key={tariff.id}
                  data-testid="tariff-card"
                  className={`relative flex flex-col rounded-2xl bg-white p-6 shadow-xs transition-shadow hover:shadow-md ${
                    tariff.isPopular
                      ? 'border-2 border-[#1D4ED8]'
                      : 'border border-slate-200'
                  }`}
                >
                  {tariff.isPopular ? (
                    <span className="mb-3 inline-flex w-fit items-center gap-1 rounded-full bg-[#1D4ED8] px-3 py-1 text-xs font-semibold text-white">
                      ★ {tt('popularBadge')}
                    </span>
                  ) : null}

                  <h3 className="text-xl font-bold text-[#1E293B]">{name}</h3>
                  {desc ? (
                    <p className="mt-2 text-sm text-[#64748B]">{desc}</p>
                  ) : null}

                  <div className="mt-4 rounded-xl bg-[#F0F9FF] px-3.5 py-2.5 text-xs font-semibold text-[#1D4ED8]">
                    {priceNote}
                  </div>

                  <ul className="mt-5 flex-1 space-y-2.5 text-sm text-[#334155]">
                    {included.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 pt-2">
                    <OpenModalButton
                      label={t('tariffsCalcBtn')}
                      sourcePage="home-tariffs"
                      tariffName={name}
                      className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#059669] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#047857] transition-colors cursor-pointer"
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Blok 6: Partner Hospitals Marquee */}
      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="text-2xl sm:text-[2rem] font-bold text-[#1E293B]">
              {t('clinicsTitle')}
            </h2>
            <Link
              href="/partners"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0284C7]"
            >
              <span>{tc('learnMore')}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <ClinicsMarquee
            clinics={clinics.map((c) => ({
              id: c.id,
              name: c.name,
              logo: c.logo,
              city: getLocalizedField(c, 'city', lang),
            }))}
          />
        </div>
      </section>

      {/* Blok 7: Latest Patient Reviews (3 cards) */}
      <section className="bg-[#F0F9FF] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="text-2xl sm:text-[2rem] font-bold text-[#1E293B]">
              {t('reviewsTitle')}
            </h2>
            <Link
              href="/reviews"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0284C7]"
            >
              <span>{t('reviewsViewAll')}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {reviews.map((rev) => {
              // Privacy guard: never expose patientName when isAnonymous === true
              const safeName = rev.isAnonymous
                ? tr('anonymousPatient')
                : rev.patientName;
              const rawText = getLocalizedField(rev, 'reviewText', lang);
              const excerpt =
                rawText.length > 150 ? `${rawText.slice(0, 150).trimEnd()}...` : rawText;
              const dirLabel =
                directionNameMap.get(rev.directionSlug) ||
                (tc.has(`directions.${rev.directionSlug}`)
                  ? tc(`directions.${rev.directionSlug}`)
                  : rev.directionSlug);

              return (
                <article
                  key={rev.id}
                  className="flex flex-col rounded-2xl border border-sky-100 bg-white p-6 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex rounded-full bg-[#F0F9FF] px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                      {dirLabel}
                    </span>
                    <div className="flex items-center gap-0.5" aria-label={`${rev.rating}/5`}>
                      {Array.from({ length: 5 }, (_, idx) => (
                        <Star
                          key={idx}
                          className={`h-4 w-4 ${
                            idx < rev.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="mt-4 flex-1 text-sm leading-relaxed text-[#334155]">
                    “{excerpt}”
                  </p>

                  <div className="mt-4 border-t border-slate-100 pt-3 flex items-center justify-between text-xs text-[#64748B]">
                    <span className="font-semibold text-[#1E293B]">{safeName}</span>
                    <span>{rev.country}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Blok 8: Latest Medical Library Articles (3 cards) */}
      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="text-2xl sm:text-[2rem] font-bold text-[#1E293B]">
              {t('libraryTitle')}
            </h2>
            <Link
              href="/library"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0284C7]"
            >
              <span>{t('libraryViewAll')}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {articles.map((art) => {
              const title = getLocalizedField(art, 'title', lang);
              const plain = sanitizePlainText(getLocalizedField(art, 'body', lang));
              const excerpt = plain.length > 100 ? `${plain.slice(0, 100).trimEnd()}...` : plain;
              const dateLabel = art.publishedAt
                ? formatLocalizedDate(art.publishedAt, lang as Locale)
                : '';
              const catKey =
                art.category === 'advice' ||
                art.category === 'video' ||
                art.category === 'travel-guide'
                  ? art.category
                  : 'article';

              return (
                <Link
                  key={art.id}
                  href={`/library/${art.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:border-sky-300 hover:shadow-md"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                    <Image
                      src={art.coverImage || '/images/library/checkup-guide.webp'}
                      alt={title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                      {tl(`categories.${catKey}`)}
                    </span>
                    {art.category === 'video' || art.youtubeUrl ? (
                      <span className="absolute inset-0 flex items-center justify-center bg-black/20">
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-[#1D4ED8] shadow-md">
                          <Play className="ml-0.5 h-4 w-4 fill-current" />
                        </span>
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="line-clamp-2 text-lg font-bold text-[#1E293B] group-hover:text-[#1D4ED8]">
                      {title}
                    </h3>
                    <p className="mt-2 line-clamp-2 flex-1 text-sm text-[#64748B]">
                      {excerpt}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-[#64748B]">
                      {dateLabel ? (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>{dateLabel}</span>
                        </span>
                      ) : <span />}
                      <span className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8]">
                        <span>{tl('readBtn')}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Blok 9: Quick Lead Form */}
      <section className="bg-gradient-to-br from-[#1D4ED8] to-[#0284C7] py-14 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="text-white lg:col-span-5">
              <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
                {t('quickFormTitle')}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-sky-100">
                {t('quickFormSubtitle')}
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-xl sm:p-8 lg:col-span-7">
              <LeadForm sourcePage="/" telegramUrl={settings.telegram_url} />
            </div>
          </div>
        </div>
      </section>
      </main>
    </>
  );
}
