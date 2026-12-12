import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ShieldCheck } from 'lucide-react';
import { isValidLocale } from '@/lib/i18n-helpers';
import { buildPageMetadata } from '@/lib/seo';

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

  const t = await getTranslations('privacy');

  return (
    <main id="main" className="flex-1">
      <section className="bg-gradient-to-br from-[#1D4ED8] to-[#0284C7] py-12 text-white sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold">
            <ShieldCheck className="h-4 w-4 text-emerald-300" />
            <span>PIPA & GDPR</span>
          </div>
          <h1 className="text-3xl font-bold sm:text-4xl">{t('title')}</h1>
          <p className="mt-3 text-base text-sky-100 sm:text-lg">{t('subtitle')}</p>
        </div>
      </section>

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
