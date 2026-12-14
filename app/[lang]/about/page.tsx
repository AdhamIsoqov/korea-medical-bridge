import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ShieldCheck, Award, Building } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getLocalizedField, isValidLocale } from '@/lib/i18n-helpers';
import { getSiteSettingsSafe } from '@/lib/site-settings';
import { sanitizeHtmlContent } from '@/lib/sanitize';
import { buildPageMetadata } from '@/lib/seo';
import { PageHero } from '@/components/sections/PageHero';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Container } from '@/components/ui/Container';
import {
  CertificateGallery,
  type LocalizedCertificate,
} from '@/components/public/CertificateGallery';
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
    path: '/about',
    title: ts('aboutTitle'),
    description: ts('aboutDesc'),
    ogType: 'website',
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) {
    notFound();
  }

  setRequestLocale(lang);

  const [t, tf, tn, settings, teamMembers] = await Promise.all([
    getTranslations('about'),
    getTranslations('footer'),
    getTranslations('nav'),
    getSiteSettingsSafe(),
    prisma.teamMember.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    }),
  ]);

  const missionHtml = sanitizeHtmlContent(
    getLocalizedField(settings as unknown as Record<string, unknown>, 'mission_text', lang)
  );

  const certificates: LocalizedCertificate[] = settings.certificates.map((c) => ({
    url: c.url,
    title: getLocalizedField(c as unknown as Record<string, unknown>, 'title', lang),
  }));

  return (
    <main id="main" className="flex-1">
      {/* Breadcrumbs (M4.8, T6-C) — light strip directly above the hero,
          identical placement on all ten Breadcrumbs routes */}
      <Container className="pt-4">
        <Breadcrumbs
          items={[
            { label: tn('home'), href: `/${lang}` },
            { label: t('title') },
          ]}
        />
      </Container>

      {/* Hero (M4.8, T6-C — tone="light", single h1 owner) */}
      <PageHero tone="light" title={t('title')} description={t('subtitle')} />

      {/* Mission & History */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-2xl font-bold text-[#1E293B] sm:text-3xl">
                {t('missionTitle')}
              </h2>
              <div
                className="prose prose-slate mt-5 max-w-none leading-relaxed text-[#334155]"
                dangerouslySetInnerHTML={{ __html: missionHtml }}
              />
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
                <Image
                  src="/images/about-office.webp"
                  alt={t('title')}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Official License & Certificates */}
      <section className="bg-[#F0F9FF] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-3xl">
            <h2 className="text-2xl font-bold text-[#1E293B] sm:text-3xl">
              {t('licenseTitle')}
            </h2>
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-sky-200 bg-white p-4 text-sm font-medium text-[#1E293B] shadow-2xs">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" />
              <div className="space-y-1">
                <p className="font-semibold text-[#1D4ED8]">{tf('ministryNotice')}</p>
                <p className="text-[#475569]">{t('agencyNotice')}</p>
              </div>
            </div>
          </div>

          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-sky-100 bg-white p-4 shadow-2xs">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                <Award className="h-4 w-4 text-[#1D4ED8]" />
                <span>{t('regNumber')}</span>
              </div>
              <p className="mt-1.5 text-lg font-bold text-[#1E293B]">
                {settings.registration_number}
              </p>
            </div>

            <div className="rounded-xl border border-sky-100 bg-white p-4 shadow-2xs">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                <ShieldCheck className="h-4 w-4 text-[#059669]" />
                <span>{t('certExpiry')}</span>
              </div>
              <p className="mt-1.5 text-lg font-bold text-[#1E293B]">
                {settings.certificate_expiry}
              </p>
            </div>

            <div className="rounded-xl border border-sky-100 bg-white p-4 shadow-2xs">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                <Building className="h-4 w-4 text-[#0284C7]" />
                <span>{t('businessNumber')}</span>
              </div>
              <p className="mt-1.5 text-lg font-bold text-[#1E293B]">
                {settings.business_number}
              </p>
            </div>
          </div>

          <CertificateGallery items={certificates} />
        </div>
      </section>

      {/* Stats */}
      {settings.stats.length > 0 ? (
        <section className="bg-white py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-8 text-center text-2xl font-bold text-[#1E293B] sm:text-3xl">
              {t('statsTitle')}
            </h2>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {settings.stats.map((stat, idx) => {
                const label = getLocalizedField(
                  stat as unknown as Record<string, unknown>,
                  'label',
                  lang
                );
                return (
                  <div
                    key={idx}
                    className="rounded-2xl border border-sky-100 bg-[#F0F9FF] p-6 text-center"
                  >
                    <p className="text-3xl font-extrabold text-[#1D4ED8] sm:text-4xl">
                      {stat.value}
                    </p>
                    <p className="mt-2 text-sm font-medium text-[#475569]">{label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* Team Section (Controlled by team_visible setting) */}
      {settings.team_visible && teamMembers.length > 0 ? (
        <section className="bg-[#F0F9FF] py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-8 text-2xl font-bold text-[#1E293B] sm:text-3xl">
              {t('teamTitle')}
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {teamMembers.map((member) => {
                const name = getLocalizedField(member, 'name', lang);
                const position = getLocalizedField(member, 'position', lang);
                const bio = getLocalizedField(member, 'bio', lang);
                return (
                  <article
                    key={member.id}
                    className="flex flex-col items-center rounded-2xl border border-sky-100 bg-white p-6 text-center shadow-xs"
                  >
                    <div className="relative h-36 w-36 overflow-hidden rounded-full border-4 border-[#F0F9FF] bg-slate-100">
                      <Image
                        src={member.photo || '/images/team/team-1.webp'}
                        alt={name}
                        fill
                        sizes="144px"
                        className="object-cover"
                      />
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-[#1E293B]">{name}</h3>
                    {position ? (
                      <p className="mt-1 text-sm font-semibold text-[#0284C7]">
                        {position}
                      </p>
                    ) : null}
                    {bio ? (
                      <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                        {bio}
                      </p>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* CTA */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-gradient-to-r from-[#1D4ED8] to-[#0284C7] p-8 text-center text-white shadow-md">
            <h2 className="text-2xl font-bold">{t('ctaTitle')}</h2>
            <div className="mt-5">
              <OpenModalButton
                label={t('ctaBtn')}
                sourcePage="/about"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#059669] px-6 py-3 text-base font-semibold text-white hover:bg-[#047857] transition-colors cursor-pointer"
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
