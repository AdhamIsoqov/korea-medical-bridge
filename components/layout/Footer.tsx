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
    { label: 'Telegram', href: settings.telegram_url, color: '#229ED9' },
    { label: 'WhatsApp', href: settings.whatsapp_url, color: '#25D366' },
    { label: 'KakaoTalk', href: settings.kakao_url, color: '#FEE500' },
  ];

  const mapSrc = `https://www.google.com/maps?q=Yeoju-si,+Gyeonggi-do,+South+Korea&z=14&output=embed`;

  return (
    <footer className="relative mx-3 mb-3 mt-3 overflow-hidden rounded-[1.75rem] bg-primary text-[var(--kmb-color-on-primary)] shadow-[0_12px_40px_rgba(16,34,46,0.18)] sm:mx-5 sm:mb-4 sm:mt-4 lg:mx-8 lg:mb-6 lg:mt-6">
      <div className="mx-auto w-full max-w-[var(--kmb-container)] px-[var(--kmb-container-gutter)] py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Col 1: Brand */}
          <div className="space-y-4">
            <Link href="/" className="inline-block rounded-kmb-sm bg-white px-3 py-2">
              <Image
                src="/images/logo-kmb.png"
                alt="K-Travel Agency | Korea Medical Bridge"
                width={160}
                height={63}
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
            <div className="mt-6 flex items-center gap-3">
              {messengerLinks.map((m) => (
                <a
                  key={m.label}
                  href={m.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={m.label}
                  aria-label={m.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 transition-colors duration-[200ms] hover:bg-white/20"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill={m.label === 'KakaoTalk' ? '#FEE500' : m.color}
                    aria-hidden="true"
                  >
                    {m.label === 'Telegram' ? (
                      <path d="M21.9 4.6 18.9 19c-.2 1-0.8 1.2-1.6.8l-4.6-3.4-2.2 2.1c-.2.3-.5.5-.9.5l.3-4.6L18.2 6c.4-.3-.1-.5-.6-.2L7.4 12.2 3 10.8c-1-.3-1-1 .2-1.5L20.6 3.3c.8-.3 1.5.2 1.3 1.3z" />
                    ) : m.label === 'WhatsApp' ? (
                      <path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.6-6.1c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.7.8-.8 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4 0-.5.1-.7l.4-.5c.1-.2.1-.3 0-.5l-.8-2c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s1 2.6 1.1 2.8c.1.2 1.9 2.9 4.6 4 .6.3 1.1.5 1.5.6.6.2 1.2.2 1.7.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
                    ) : (
                      <path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.7 1.4 5.1 3.7 6.7v3.2l3.1-1.7c1 .3 2.1.4 3.2.4 5.5 0 10-3.9 10-8.7S17.5 3 12 3zm1.1 11.9-2.6-2.7-5 2.7 5.5-5.8 2.6 2.7 5-2.7-5.5 5.8z" />
                    )}
                  </svg>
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

        {/* Location map (embed — no API key needed) */}
        <div className="mt-10 overflow-hidden rounded-kmb-md border border-white/20 shadow-[0_8px_32px_rgba(2,12,27,0.35)]">
          <iframe
            src={mapSrc}
            title={localizedAddress}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-56 w-full border-0 sm:h-64"
          />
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
