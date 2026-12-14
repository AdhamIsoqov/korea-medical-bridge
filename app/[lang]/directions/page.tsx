import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { prisma } from '@/lib/prisma';
import { getLocalizedField, isValidLocale } from '@/lib/i18n-helpers';
import { getSiteSettingsSafe } from '@/lib/site-settings';
import { buildPageMetadata } from '@/lib/seo';
import { LeadForm } from '@/components/forms/LeadForm';
import { PageHero } from '@/components/sections/PageHero';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Container } from '@/components/ui/Container';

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
    path: '/directions',
    title: ts('directionsTitle'),
    description: ts('directionsDesc'),
    ogType: 'website',
  });
}

export default async function DirectionsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) {
    notFound();
  }

  setRequestLocale(lang);

  const [t, th, tn, settings, directions] = await Promise.all([
    getTranslations('directions'),
    getTranslations('home'),
    getTranslations('nav'),
    getSiteSettingsSafe(),
    prisma.direction.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    }),
  ]);

  return (
    <main id="main" className="flex-1">
      {/* Breadcrumbs (M4.1) — light strip directly above the hero, identical
          placement on all four T6-A pages */}
      <Container className="pt-4">
        <Breadcrumbs
          items={[
            { label: tn('home'), href: `/${lang}` },
            { label: t('title') },
          ]}
        />
      </Container>

      {/* Hero (M4.1 — plan 19.4 tone="light", single h1 owner) */}
      <PageHero tone="light" title={t('title')} description={t('subtitle')} />

      {/* Grid of Directions */}
      <section className="bg-[#F0F9FF] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {directions.map((dir) => {
              const title = getLocalizedField(dir, 'name', lang);
              const shortDesc = getLocalizedField(dir, 'shortDesc', lang);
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
                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="text-xl font-bold text-[#1E293B]">{title}</h2>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#64748B]">
                      {shortDesc}
                    </p>
                    <div className="mt-5 pt-2">
                      <Link
                        href={`/directions/${dir.slug}`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0284C7]"
                      >
                        <span>{t('detailsBtn')}</span>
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

      {/* Bottom Quick Lead Form */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-bold text-[#1E293B]">{t('quickFormTitle')}</h2>
            <p className="mt-1.5 text-sm text-[#64748B]">{th('quickFormSubtitle')}</p>
            <div className="mt-6">
              <LeadForm sourcePage="/directions" telegramUrl={settings.telegram_url} compact />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
