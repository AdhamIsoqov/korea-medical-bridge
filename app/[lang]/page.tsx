import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { prisma } from '@/lib/prisma';
import {
  formatLocalizedDate,
  getLocalizedField,
  isValidLocale,
} from '@/lib/i18n-helpers';
import { HomeHeroActions } from '@/components/public/HomeHeroActions';

export const dynamic = 'force-dynamic';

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

  const t = await getTranslations('home');
  const td = await getTranslations('directions');

  const directions = await prisma.direction.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
  });

  return (
    <div>
      {/* Hero Section (M1 Foundation Shell) */}
      <section className="bg-gradient-to-br from-[#1D4ED8] via-[#0369A1] to-[#0284C7] text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-sky-50">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" />
              <span>{t('heroBadge')}</span>
            </div>

            <h1 className="mt-5 text-3xl sm:text-4xl lg:text-[2.5rem] font-bold leading-tight tracking-tight">
              {t('heroTitle')}
            </h1>

            <p className="mt-4 text-base sm:text-lg leading-relaxed text-sky-100">
              {t('heroSubtitle')}
            </p>

            <HomeHeroActions />
          </div>
        </div>
      </section>

      {/* Directions Preview Grid */}
      <section className="bg-[#F0F9FF] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl sm:text-[2rem] font-bold text-[#1E293B]">
                {t('directionsTitle')}
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">
                {formatLocalizedDate(new Date('2026-11-25T12:00:00Z'), lang)}
              </p>
            </div>
            <Link
              href="/directions"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0284C7]"
            >
              <span>{t('heroCtaSecondary')}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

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
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-xl font-bold text-[#1E293B]">{title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-[#64748B]">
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
    </div>
  );
}
