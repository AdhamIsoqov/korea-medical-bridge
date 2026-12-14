import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { isValidLocale } from '@/lib/i18n-helpers';
import { buildPageMetadata } from '@/lib/seo';
import { PageHero } from '@/components/sections/PageHero';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Container } from '@/components/ui/Container';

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
    path: '/privacy',
    title: ts('privacyTitle'),
    description: ts('privacyDesc'),
    ogType: 'website',
  });
}

const SECTION_KEYS = ['s1', 's2', 's3', 's4', 's5', 's6', 's7'] as const;

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) {
    notFound();
  }

  setRequestLocale(lang);

  const [t, tn] = await Promise.all([
    getTranslations('privacy'),
    getTranslations('nav'),
  ]);

  return (
    <main id="main" className="flex-1">
      {/* Breadcrumbs (T6-C) — light strip directly above the hero,
          identical placement on all ten Breadcrumbs routes */}
      <Container className="pt-4">
        <Breadcrumbs
          items={[
            { label: tn('home'), href: `/${lang}` },
            { label: t('title') },
          ]}
        />
      </Container>

      {/* Hero (T6-C — tone="light", single h1 owner). NOTE: /privacy has NO
          reference counterpart in the reference archive — the mapping is
          UNAVAILABLE; only the shared shell is applied. */}
      <PageHero tone="light" title={t('title')} description={t('subtitle')} />

      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-6">
            {SECTION_KEYS.map((key) => (
              <article
                key={key}
                className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6"
              >
                <h2 className="text-lg font-bold text-[#1E293B] sm:text-xl">
                  {t(`sections.${key}.title`)}
                </h2>
                <p className="mt-2.5 text-base leading-relaxed text-[#475569]">
                  {t(`sections.${key}.content`)}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
