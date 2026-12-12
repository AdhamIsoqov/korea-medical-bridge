import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Phone, Smartphone, MapPin, Clock } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { type Locale } from '@/lib/i18n-helpers';
import { type SiteSettingsData } from '@/lib/site-settings';

interface FooterProps {
  lang: Locale;
  settings: SiteSettingsData;
}

/** Footer navigation entries (privacy handled separately). */
const FOOTER_NAV = [
  { href: '/', key: 'home' },
  { href: '/directions', key: 'directions' },
  { href: '/tariffs', key: 'tariffs' },
  { href: '/library', key: 'library' },
  { href: '/reviews', key: 'reviews' },
  { href: '/about', key: 'about' },
  { href: '/partners', key: 'partners' },
  { href: '/contact', key: 'contact' },
] as const;

export async function Footer({ lang, settings }: FooterProps) {
  const t = await getTranslations('footer');
  const tn = await getTranslations('nav');
  const td = await getTranslations('disclaimer');

  const localizedAddress =
    settings[`address_${lang}` as keyof SiteSettingsData]?.toString() || settings.address_uz;
  const localizedWorkHours =
    settings[`work_hours_${lang}` as keyof SiteSettingsData]?.toString() ||
    settings.work_hours_uz;

  const officeTelHref = `tel:${settings.office_phone.replace(/[^+\d]/g, '')}`;
  const mobileTelHref = `tel:${settings.mobile_phone.replace(/[^+\d]/g, '')}`;

  const messengerLinks = [
    { label: 'Telegram', href: settings.telegram_url, className: 'bg-[#0088cc] text-white' },
    { label: 'WhatsApp', href: settings.whatsapp_url, className: 'bg-[#25D366] text-white' },
    { label: 'KakaoTalk', href: settings.kakao_url, className: 'bg-[#FFE812] text-[#1E293B]' },
  ];

  return (
    <footer className="bg-primary text-[var(--kmb-color-on-primary)]">
      <div className="mx-auto w-full max-w-[var(--kmb-container)] px-[var(--kmb-container-gutter)] py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Col 1: Brand */}
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <Image
                src="/images/logo-light.svg"
                alt="K-Travel Agency | Korea Medical Bridge"
                width={160}
                height={40}
                className="h-8 w-auto object-contain lg:h-10"
              />
            </Link>
            <p className="text-sm leading-relaxed opacity-80">{t('companyDesc')}</p>
            <p className="rounded-kmb-sm border border-white/20 bg-white/10 p-3 text-xs leading-relaxed opacity-90">
              {t('ministryNotice')}
            </p>
          </div>

          {/* Col 2: Navigation */}
          <nav aria-label={t('quickLinks')}>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-[var(--kmb-tracking-wide)] opacity-90">
              {t('quickLinks')}
            </h2>
            <ul className="space-y-1 text-sm">
              {FOOTER_NAV.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-8 items-center py-1 opacity-80 transition-opacity duration-[120ms] hover:text-[var(--kmb-color-on-primary)] hover:opacity-100"
                  >
                    {tn(item.key)}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/privacy"
                  className="inline-flex min-h-8 items-center py-1 opacity-80 transition-opacity duration-[120ms] hover:text-[var(--kmb-color-on-primary)] hover:opacity-100"
                >
                  {t('privacyPolicy')}
                </Link>
              </li>
            </ul>
          </nav>

          {/* Col 3: Working hours (settings-driven) */}
          <div>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-[var(--kmb-tracking-wide)] opacity-90">
              {t('workHours')}
            </h2>
            <div className="flex items-start gap-2.5 text-sm opacity-90">
              <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p className="leading-relaxed">{localizedWorkHours}</p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {messengerLinks.map((m) => (
                <a
                  key={m.label}
                  href={m.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-h-11 items-center rounded-kmb-sm px-3 text-xs font-semibold transition-opacity duration-[120ms] hover:opacity-90 ${m.className}`}
                >
                  {m.label}
                </a>
              ))}
            </div>
          </div>

          {/* Col 4: Contacts */}
          <div className="space-y-3">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-[var(--kmb-tracking-wide)] opacity-90">
              {t('contactsTitle')}
            </h2>
            <div className="flex items-start gap-2.5 text-sm opacity-90">
              <Phone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <span className="block text-xs opacity-70">{t('officePhone')}</span>
                <a href={officeTelHref} className="font-medium hover:opacity-100">
                  {settings.office_phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-sm opacity-90">
              <Smartphone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <span className="block text-xs opacity-70">{t('mobilePhone')}</span>
                <a href={mobileTelHref} className="font-medium hover:opacity-100">
                  {settings.mobile_phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-sm opacity-90">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <span className="block text-xs opacity-70">{t('addressLabel')}</span>
                <span>{localizedAddress}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Medical Disclaimer */}
        <div className="mt-10 rounded-kmb-md border border-white/20 bg-white/5 p-4 text-xs leading-relaxed opacity-90">
          <strong className="font-semibold">{td('title')}: </strong>
          {td('text')}
        </div>

        {/* Bottom line */}
        <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-white/20 pt-6 text-xs opacity-70 sm:flex-row sm:items-center">
          <p>{t('copyright')}</p>
          <div className="flex items-center gap-4">
            <Link href="/partners" className="hover:text-[var(--kmb-color-on-primary)]">
              {t('partnersLink')}
            </Link>
            <Link href="/privacy" className="hover:text-[var(--kmb-color-on-primary)]">
              {t('privacyPolicy')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
