import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Handshake, Briefcase, Building2, BarChart3, MapPin, ExternalLink } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getLocalizedField, isValidLocale } from '@/lib/i18n-helpers';
import { getSiteSettingsSafe } from '@/lib/site-settings';
import { parseStringArray } from '@/lib/serializers';
import { buildPageMetadata } from '@/lib/seo';
import { PageHero } from '@/components/sections/PageHero';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { B2BPartnerForm } from '@/components/public/B2BPartnerForm';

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
    path: '/partners',
    title: ts('partnersTitle'),
    description: ts('partnersDesc'),
    ogType: 'website',
  });
}

const BENEFIT_ICONS = [Handshake, Briefcase, Building2, BarChart3] as const;

export default async function PartnersPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) {
    notFound();
  }

  setRequestLocale(lang);

  const [t, tc, tn, settings, clinics, directions] = await Promise.all([
    getTranslations('partners'),
    getTranslations('common'),
    getTranslations('nav'),
    getSiteSettingsSafe(),
    prisma.clinic.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    }),
    prisma.direction.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    }),
  ]);

  const directionMap = new Map<string, string>();
  for (const d of directions) {
    directionMap.set(d.slug, getLocalizedField(d, 'name', lang));
  }

  return (
    <main id="main" className="flex-1">
      {/* Hero (M4.7, T6-C — tone="light", single h1 owner) */}
      <PageHero
        tone="light"
        bgImage="/images/directions/oncology.webp"
        title={t('title')}
        description={t('subtitle')}
        breadcrumb={
          <Breadcrumbs
              tone="media"
            items={[
              { label: tn('home'), href: `/${lang}` },
              { label: t('title') },
            ]}
          />
        }
      />

      {/* B2B Benefits */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-8 text-2xl font-bold text-[#1E293B] sm:text-3xl">
            {t('benefitsTitle')}
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {([1, 2, 3, 4] as const).map((idx, arrIdx) => {
              const Icon = BENEFIT_ICONS[arrIdx] || Handshake;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-[#F0F9FF]/50 p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1D4ED8] text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#1E293B]">
                    {t(`benefits.${idx}.title`)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                    {t(`benefits.${idx}.desc`)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Partner Korean Hospitals */}
      <section className="bg-[#F0F9FF] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-8 text-2xl font-bold text-[#1E293B] sm:text-3xl">
            {t('hospitalsTitle')}
          </h2>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {clinics.map((clinic) => {
              const city = getLocalizedField(clinic, 'city', lang);
              const desc = getLocalizedField(clinic, 'desc', lang);
              const slugs = parseStringArray(clinic.directionSlugs);
              const safeWebsite =
                clinic.websiteUrl && /^https?:\/\//i.test(clinic.websiteUrl)
                  ? clinic.websiteUrl
                  : null;

              return (
                <article
                  key={clinic.id}
                  className="flex flex-col rounded-2xl border border-sky-100 bg-white p-6 shadow-[0_4px_16px_rgba(16,34,46,0.08)] transition-shadow duration-[200ms] hover:shadow-[0_8px_24px_rgba(16,34,46,0.14)]"
                >
                  {clinic.logo ? (
                    <div className="mb-4 flex h-16 items-center justify-center">
                      <Image
                        src={clinic.logo}
                        alt={clinic.name}
                        width={180}
                        height={64}
                        className="h-16 w-auto max-w-[220px] object-contain"
                      />
                    </div>
                  ) : null}

                  <h3 className="text-xl font-bold text-[#1E293B]">{clinic.name}</h3>
                  {city ? (
                    <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7]">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>{city}</span>
                    </p>
                  ) : null}

                  {slugs.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {slugs.map((slug) => (
                        <span
                          key={slug}
                          className="rounded-full bg-[#F0F9FF] px-2.5 py-0.5 text-xs font-medium text-[#1D4ED8]"
                        >
                          {directionMap.get(slug) ||
                            (tc.has(`directions.${slug}`)
                              ? tc(`directions.${slug}`)
                              : slug)}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  {desc ? (
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-[#64748B]">
                      {desc}
                    </p>
                  ) : null}

                  {safeWebsite ? (
                    <a
                      href={safeWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
                    >
                      <span>{t('visitSite')}</span>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  ) : null}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* B2B Application Form */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-bold text-[#1E293B]">{t('formTitle')}</h2>
            <p className="mt-1.5 text-sm text-[#64748B]">{t('formSubtitle')}</p>
            <div className="mt-6">
              <B2BPartnerForm telegramUrl={settings.telegram_url} />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
