import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Check, X, Clock } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getLocalizedField, isValidLocale, type Locale } from '@/lib/i18n-helpers';
import { parseStringArray } from '@/lib/serializers';
import { buildPageMetadata } from '@/lib/seo';
import { PageHero } from '@/components/sections/PageHero';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Container } from '@/components/ui/Container';
import { OpenModalButton } from '@/components/public/OpenModalButton';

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
    path: '/tariffs',
    title: ts('tariffsTitle'),
    description: ts('tariffsDesc'),
    ogType: 'website',
  });
}

function getLocalizedStringArray(
  record: Record<string, unknown>,
  baseField: string,
  lang: Locale
): string[] {
  const order: Locale[] = [lang, 'uz', 'ru', 'en', 'ko'];
  for (const l of order) {
    const raw = record[`${baseField}_${l}`];
    if (typeof raw === 'string') {
      const parsed = parseStringArray(raw);
      if (parsed.length > 0) return parsed;
    }
  }
  return [];
}

export default async function TariffsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) {
    notFound();
  }

  setRequestLocale(lang);

  const [t, tn, tariffs] = await Promise.all([
    getTranslations('tariffs'),
    getTranslations('nav'),
    prisma.tariff.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    }),
  ]);

  return (
    <main id="main" className="flex-1">
      {/* Breadcrumbs (M4.3, T6-B) — light strip directly above the hero,
          identical placement on all six Breadcrumbs routes */}
      <Container className="pt-4">
        <Breadcrumbs
          items={[
            { label: tn('home'), href: `/${lang}` },
            { label: t('title') },
          ]}
        />
      </Container>

      {/* Hero (M4.3, T6-B — tone="light", single h1 owner) */}
      <PageHero tone="light" title={t('title')} description={t('subtitle')} />

      {/* Tariff Cards Grid */}
      <section className="bg-[#F0F9FF] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            {tariffs.map((tariff) => {
              const name = getLocalizedField(tariff, 'name', lang);
              const desc = getLocalizedField(tariff, 'desc', lang);
              const duration = getLocalizedField(tariff, 'duration', lang);
              const priceNote =
                getLocalizedField(tariff, 'priceNote', lang) || t('defaultPriceNote');
              const included = getLocalizedStringArray(
                tariff as unknown as Record<string, unknown>,
                'included',
                lang
              );
              // Only fallback excluded if current locale's excluded array is empty? Wait: if ALL are empty, returns [] cleanly!
              const rawExcludedCurrent = tariff[`excluded_${lang}` as keyof typeof tariff];
              const excluded =
                typeof rawExcludedCurrent === 'string' && parseStringArray(rawExcludedCurrent).length === 0 && rawExcludedCurrent.trim() === '[]'
                  ? []
                  : getLocalizedStringArray(
                      tariff as unknown as Record<string, unknown>,
                      'excluded',
                      lang
                    );

              return (
                <article
                  key={tariff.id}
                  data-testid="tariff-card"
                  className={`relative flex flex-col rounded-2xl bg-white p-6 shadow-sm sm:p-7 ${
                    tariff.isPopular
                      ? 'border-2 border-[#1D4ED8]'
                      : 'border border-slate-200'
                  }`}
                >
                  {tariff.isPopular ? (
                    <span className="mb-3 inline-flex w-fit items-center gap-1 rounded-full bg-[#1D4ED8] px-3 py-1 text-xs font-semibold text-white">
                      ★ {t('popularBadge')}
                    </span>
                  ) : null}

                  <h2 className="text-xl font-bold text-[#1E293B]">{name}</h2>
                  {desc ? (
                    <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{desc}</p>
                  ) : null}

                  <div className="mt-4 rounded-xl bg-[#F0F9FF] px-3.5 py-2.5 text-xs font-semibold text-[#1D4ED8]">
                    {priceNote}
                  </div>

                  {duration ? (
                    <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#475569]">
                      <Clock className="h-4 w-4 text-[#0284C7]" />
                      <span>
                        {t('durationLabel')}: {duration}
                      </span>
                    </div>
                  ) : null}

                  <div className="mt-5 flex-1 space-y-4">
                    {included.length > 0 ? (
                      <div>
                        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#059669]">
                          {t('includedTitle')}
                        </p>
                        <ul className="space-y-2 text-sm text-[#334155]">
                          {included.map((item, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {excluded.length > 0 ? (
                      <div>
                        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#64748B]">
                          {t('excludedTitle')}
                        </p>
                        <ul className="space-y-2 text-sm text-[#64748B]">
                          {excluded.map((item, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <X className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-6 pt-2">
                    <OpenModalButton
                      label={t('calculateBtn')}
                      sourcePage="tariffs"
                      tariffName={name}
                      className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#059669] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#047857] transition-colors cursor-pointer"
                    />
                  </div>
                </article>
              );
            })}
          </div>

          <p className="mt-8 rounded-2xl border border-sky-200 bg-white p-5 text-center text-sm leading-relaxed text-[#475569]">
            {t('bottomNote')}
          </p>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-gradient-to-r from-[#1D4ED8] to-[#0284C7] p-8 text-center text-white shadow-md">
            <h2 className="text-2xl font-bold">{t('whichPackageTitle')}</h2>
            <p className="mt-2 text-base text-sky-100">{t('whichPackageText')}</p>
            <div className="mt-6">
              <OpenModalButton
                label={t('freeConsultBtn')}
                sourcePage="tariffs-bottom-cta"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#059669] px-6 py-3 text-base font-semibold text-white hover:bg-[#047857] transition-colors cursor-pointer"
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
