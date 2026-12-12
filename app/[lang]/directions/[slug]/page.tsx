import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowRight, ChevronRight, MapPin, ShieldCheck } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { prisma } from '@/lib/prisma';
import { getLocalizedField, isValidLocale, type Locale } from '@/lib/i18n-helpers';
import { getSiteSettingsSafe } from '@/lib/site-settings';
import { parseFaqs, parseStringArray, type FaqItem } from '@/lib/serializers';
import { sanitizeHtmlContent, sanitizePlainText } from '@/lib/sanitize';
import { buildPageMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/seo/JsonLd';
import { FaqAccordion, type LocalizedFaqItem } from '@/components/public/FaqAccordion';
import { LeadForm } from '@/components/forms/LeadForm';

export const dynamic = 'force-dynamic';

function getLocalizedDocsList(
  direction: Record<string, unknown>,
  lang: Locale
): string[] {
  const order: Locale[] = [lang, 'uz', 'ru', 'en', 'ko'];
  for (const loc of order) {
    const raw = direction[`docsList_${loc}`];
    if (typeof raw === 'string') {
      const parsed = parseStringArray(raw);
      if (parsed.length > 0) return parsed;
    }
  }
  return [];
}

function getLocalizedFaqs(rawFaqs: string, lang: Locale): LocalizedFaqItem[] {
  const items: FaqItem[] = parseFaqs(rawFaqs);
  return items
    .map((faq) => {
      const question = getLocalizedField(
        faq as unknown as Record<string, unknown>,
        'question',
        lang
      );
      const answer = getLocalizedField(
        faq as unknown as Record<string, unknown>,
        'answer',
        lang
      );
      return { question, answer };
    })
    .filter((f) => f.question.length > 0 && f.answer.length > 0);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isValidLocale(lang)) return {};

  const direction = await prisma.direction.findFirst({
    where: { slug, isActive: true },
  });
  if (!direction) return {};

  const name = getLocalizedField(direction, 'name', lang);
  const shortDesc = getLocalizedField(direction, 'shortDesc', lang);
  const metaTitle = getLocalizedField(direction, 'metaTitle', lang) || `${name} | KMB`;
  const metaDesc =
    getLocalizedField(direction, 'metaDesc', lang) ||
    shortDesc ||
    sanitizePlainText(getLocalizedField(direction, 'body', lang));

  return buildPageMetadata({
    lang,
    path: `/directions/${slug}`,
    title: metaTitle,
    description: metaDesc,
    ogType: 'article',
    ogImage: direction.coverImage || '/images/directions/check-up.webp',
  });
}

export default async function DirectionDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!isValidLocale(lang)) {
    notFound();
  }

  setRequestLocale(lang);

  const direction = await prisma.direction.findFirst({
    where: { slug, isActive: true },
  });

  if (!direction) {
    notFound();
  }

  const [t, te, settings, allClinics, otherDirections] = await Promise.all([
    getTranslations('directions'),
    getTranslations('publicExtras'),
    getSiteSettingsSafe(),
    prisma.clinic.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    }),
    prisma.direction.findMany({
      where: { isActive: true, slug: { not: slug } },
      orderBy: { sortOrder: 'asc' },
      take: 3,
    }),
  ]);

  const title = getLocalizedField(direction, 'name', lang);
  const shortDesc = getLocalizedField(direction, 'shortDesc', lang);
  const sanitizedBody = sanitizeHtmlContent(getLocalizedField(direction, 'body', lang));
  const docsList = getLocalizedDocsList(
    direction as unknown as Record<string, unknown>,
    lang
  );
  const faqs = getLocalizedFaqs(direction.faqs, lang);

  const linkedClinics = allClinics.filter((clinic) =>
    parseStringArray(clinic.directionSlugs).includes(slug)
  );

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <JsonLd data={faqJsonLd} />
      <main id="main" className="flex-1">

      {/* B.1. Hero Banner + Breadcrumb */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#1D4ED8] to-[#0284C7] py-12 text-white sm:py-16">
        {direction.coverImage ? (
          <Image
            src={direction.coverImage}
            alt={title}
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-20"
          />
        ) : null}
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex flex-wrap items-center gap-1.5 text-xs font-medium text-sky-100 sm:text-sm"
          >
            <Link href="/" className="hover:text-white underline-offset-2 hover:underline">
              {t('breadcrumbHome')}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              href="/directions"
              className="hover:text-white underline-offset-2 hover:underline"
            >
              {t('breadcrumbList')}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-white font-semibold">{title}</span>
          </nav>

          <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
          {shortDesc ? (
            <p className="mt-3 max-w-3xl text-base text-sky-50 sm:text-lg">{shortDesc}</p>
          ) : null}
        </div>
      </section>

      {/* B.2. Rich Text Description */}
      <section className="bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="prose prose-slate max-w-4xl prose-headings:text-[#1E293B] prose-a:text-[#1D4ED8]">
            <div dangerouslySetInnerHTML={{ __html: sanitizedBody }} />
          </div>
        </div>
      </section>

      {/* B.3. Partner Clinics */}
      <section className="bg-[#F0F9FF] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-[#1E293B]">
            {t('partnerClinicsTitle')}
          </h2>

          {linkedClinics.length === 0 ? (
            <p className="mt-4 rounded-xl border border-sky-100 bg-white p-5 text-sm text-[#64748B]">
              {te('noClinicsNote')}
            </p>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {linkedClinics.map((clinic) => {
                const city = getLocalizedField(clinic, 'city', lang);
                const desc = getLocalizedField(clinic, 'desc', lang);

                return (
                  <article
                    key={clinic.id}
                    className="flex flex-col rounded-2xl border border-sky-100 bg-white p-5 shadow-xs"
                  >
                    {clinic.logo ? (
                      <div className="mb-4 flex h-14 items-center">
                        <Image
                          src={clinic.logo}
                          alt={clinic.name}
                          width={160}
                          height={56}
                          className="h-12 w-auto max-w-[160px] object-contain"
                        />
                      </div>
                    ) : null}
                    <h3 className="text-lg font-bold text-[#1E293B]">{clinic.name}</h3>
                    {city ? (
                      <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7]">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>{city}</span>
                      </p>
                    ) : null}
                    {desc ? (
                      <p className="mt-2.5 text-sm leading-relaxed text-[#64748B]">{desc}</p>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* B.4. Required Documents Checklist */}
      <section className="bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl rounded-2xl border border-slate-200 bg-slate-50/60 p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-[#1E293B]">
              {t('requiredDocsTitle')}
            </h2>

            {docsList.length > 0 ? (
              <ol className="mt-5 list-decimal space-y-2.5 pl-5 text-base text-[#334155]">
                {docsList.map((doc, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {doc}
                  </li>
                ))}
              </ol>
            ) : null}

            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" />
              <p>{t('docsPrivacyNote')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* B.5. FAQ Accordion */}
      {faqs.length > 0 ? (
        <section className="bg-[#F0F9FF] py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <h2 className="mb-6 text-2xl font-bold text-[#1E293B]">{t('faqTitle')}</h2>
              <FaqAccordion items={faqs} />
            </div>
          </div>
        </section>
      ) : null}

      {/* B.6. Pre-selected Lead Form */}
      <section className="bg-white py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-sky-200 bg-[#F0F9FF]/50 p-6 shadow-xs sm:p-8">
            <h2 className="text-2xl font-bold text-[#1E293B]">
              {t('directionFormTitle')}
            </h2>
            <div className="mt-6 rounded-xl bg-white p-5 sm:p-6">
              <LeadForm
                sourcePage={`directions/${slug}`}
                initialDirection={slug}
                telegramUrl={settings.telegram_url}
              />
            </div>
          </div>
        </div>
      </section>

      {/* B.7. Other Directions */}
      {otherDirections.length > 0 ? (
        <section className="bg-[#F0F9FF] py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-6 text-2xl font-bold text-[#1E293B]">
              {t('otherDirectionsTitle')}
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {otherDirections.map((other) => {
                const oTitle = getLocalizedField(other, 'name', lang);
                const oDesc = getLocalizedField(other, 'shortDesc', lang);
                return (
                  <article
                    key={other.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-xs"
                  >
                    <div className="relative aspect-video w-full bg-slate-100">
                      <Image
                        src={other.coverImage || '/images/directions/check-up.webp'}
                        alt={oTitle}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="text-lg font-bold text-[#1E293B]">{oTitle}</h3>
                      <p className="mt-2 flex-1 text-sm text-[#64748B] line-clamp-2">
                        {oDesc}
                      </p>
                      <Link
                        href={`/directions/${other.slug}`}
                        className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0284C7]"
                      >
                        <span>{t('detailsBtn')}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}
      </main>
    </>
  );
}
