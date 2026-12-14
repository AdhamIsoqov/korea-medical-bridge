import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  AlertTriangle,
  MapPin,
  Phone,
  Smartphone,
  Clock,
  Send,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';
import { isValidLocale } from '@/lib/i18n-helpers';
import { getSiteSettingsSafe, type SiteSettingsData } from '@/lib/site-settings';
import { buildPageMetadata } from '@/lib/seo';
import { PageHero } from '@/components/sections/PageHero';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Container } from '@/components/ui/Container';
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
    path: '/contact',
    title: ts('contactTitle'),
    description: ts('contactDesc'),
    ogType: 'website',
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) {
    notFound();
  }

  setRequestLocale(lang);

  const [t, tn, settings] = await Promise.all([
    getTranslations('contact'),
    getTranslations('nav'),
    getSiteSettingsSafe(),
  ]);

  const localizedAddress =
    settings[`address_${lang}` as keyof SiteSettingsData]?.toString() || settings.address_uz;
  const officeTelHref = `tel:${settings.office_phone.replace(/[^+\d]/g, '')}`;
  const mobileTelHref = `tel:${settings.mobile_phone.replace(/[^+\d]/g, '')}`;
  const safeMapsEmbed =
    settings.google_maps_embed && /^https:\/\//i.test(settings.google_maps_embed)
      ? settings.google_maps_embed
      : '';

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

      {/* Hero (M4.8, T6-C — tone="light", single h1 owner; light kept for
          consistency with the other migrated catalog pages — no design
          requirement justifies primary here) */}
      <PageHero tone="light" title={t('title')} description={t('subtitle')} />

      <section className="bg-[#F0F9FF] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Column: Lead Form */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-sm sm:p-8">
                <LeadForm
                  sourcePage="/contact"
                  telegramUrl={settings.telegram_url}
                />
              </div>
            </div>

            {/* Right Column: Office Info */}
            <div className="space-y-6 lg:col-span-6">
              {/* No-Uzbekistan-Office Warning Banner */}
              <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-[#FEF9C3] p-5 text-[#1E293B]">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                <div>
                  <h2 className="text-base font-bold">{t('noUzOfficeTitle')}</h2>
                  <p className="mt-1 text-sm leading-relaxed">{t('noUzOfficeText')}</p>
                </div>
              </div>

              {/* Korea Office Card */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
                <h2 className="text-xl font-bold text-[#1E293B]">
                  {t('koreaOfficeTitle')} (KR)
                </h2>

                <div className="space-y-4 text-sm text-[#334155]">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                        {t('addressLabel')}
                      </p>
                      <p className="mt-0.5 font-medium text-[#1E293B]">{localizedAddress}</p>
                      <p className="mt-1 text-xs text-[#64748B]">
                        {t('addressKoLabel')}: {settings.address_ko}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex items-start gap-3">
                      <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                          {t('officePhone')}
                        </p>
                        <a
                          href={officeTelHref}
                          className="mt-0.5 inline-block font-semibold text-[#1D4ED8] hover:underline"
                        >
                          {settings.office_phone}
                        </a>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                          {t('mobilePhone')}
                        </p>
                        <a
                          href={mobileTelHref}
                          className="mt-0.5 inline-block font-semibold text-[#059669] hover:underline"
                        >
                          {settings.mobile_phone}
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 border-t border-slate-100 pt-4">
                    <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#0284C7]" />
                    <div className="space-y-1">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                        {t('workHoursLabel')}
                      </p>
                      <p className="font-medium text-[#1E293B]">{t('kstHours')}</p>
                      <p className="font-medium text-[#1E293B]">{t('uztHours')}</p>
                      <p className="pt-1 text-xs text-[#059669] font-medium">
                        {t('support247')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 3 Quick Messenger Buttons */}
                <div className="border-t border-slate-100 pt-4">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                    {t('quickContactTitle')}
                  </p>
                  <div className="space-y-2.5">
                    <a
                      href={settings.telegram_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0088cc] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-95 transition-opacity"
                    >
                      <Send className="h-4 w-4" />
                      <span>{t('telegramBtn')}</span>
                    </a>
                    <a
                      href={settings.whatsapp_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-95 transition-opacity"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>{t('whatsappBtn')}</span>
                    </a>
                    <a
                      href={settings.kakao_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#FFE812] px-4 py-2.5 text-sm font-semibold text-[#1E293B] hover:opacity-95 transition-opacity"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>{t('kakaoBtn')}</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Interactive Map */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                <h2 className="text-lg font-bold text-[#1E293B]">{t('mapTitle')}</h2>
                {safeMapsEmbed ? (
                  <div className="overflow-hidden rounded-xl border border-slate-200">
                    <iframe
                      src={safeMapsEmbed}
                      title="K-Travel Agency Korea Office Map"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="h-[220px] w-full border-0 sm:h-[300px]"
                    />
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <a
                    href={settings.google_maps_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>{t('openGoogleMaps')}</span>
                  </a>
                  <a
                    href={settings.kakao_maps_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1E293B] hover:underline"
                  >
                    <ExternalLink className="h-4 w-4 text-[#0284C7]" />
                    <span>{t('openKakaoMaps')}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
