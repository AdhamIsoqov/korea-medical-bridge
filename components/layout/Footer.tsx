import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Phone, Smartphone, MapPin } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { Locale } from '@/lib/i18n-helpers';
import { SiteSettingsData } from '@/lib/site-settings';

interface FooterProps {
  lang: Locale;
  settings: SiteSettingsData;
}

export async function Footer({ lang, settings }: FooterProps) {
  const t = await getTranslations('footer');
  const tn = await getTranslations('nav');
  const td = await getTranslations('disclaimer');

  const localizedAddress =
    settings[`address_${lang}` as keyof SiteSettingsData]?.toString() || settings.address_uz;

  const officeTelHref = `tel:${settings.office_phone.replace(/[^+\d]/g, '')}`;
  const mobileTelHref = `tel:${settings.mobile_phone.replace(/[^+\d]/g, '')}`;

  return (
    <footer className="border-t border-slate-800 bg-[#0F172A] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Col 1: Company */}
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <Image
                src="/images/logo-light.svg"
                alt="K-Travel Agency | Korea Medical Bridge"
                width={160}
                height={40}
                className="h-8 w-[120px] sm:h-10 sm:w-[160px] object-contain"
              />
            </Link>
            <p className="text-sm leading-relaxed text-slate-300">{t('companyDesc')}</p>
            <p className="rounded-lg border border-slate-700 bg-slate-800/70 p-3 text-xs leading-relaxed text-sky-200">
              {t('ministryNotice')}
            </p>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h3 className="mb-4 text-base font-bold text-white">{t('quickLinks')}</h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <li>
                <Link href="/" className="inline-block py-1 text-slate-300 hover:text-white">
                  {tn('home')}
                </Link>
              </li>
              <li>
                <Link
                  href="/directions"
                  className="inline-block py-1 text-slate-300 hover:text-white"
                >
                  {tn('directions')}
                </Link>
              </li>
              <li>
                <Link href="/tariffs" className="inline-block py-1 text-slate-300 hover:text-white">
                  {tn('tariffs')}
                </Link>
              </li>
              <li>
                <Link href="/library" className="inline-block py-1 text-slate-300 hover:text-white">
                  {tn('library')}
                </Link>
              </li>
              <li>
                <Link href="/reviews" className="inline-block py-1 text-slate-300 hover:text-white">
                  {tn('reviews')}
                </Link>
              </li>
              <li>
                <Link href="/about" className="inline-block py-1 text-slate-300 hover:text-white">
                  {tn('about')}
                </Link>
              </li>
              <li>
                <Link href="/partners" className="inline-block py-1 text-slate-300 hover:text-white">
                  {t('partnersLink')}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="inline-block py-1 text-slate-300 hover:text-white">
                  {tn('contact')}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="inline-block py-1 text-slate-300 hover:text-white">
                  {t('privacyPolicy')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Korea Office Contacts */}
          <div className="space-y-3">
            <h3 className="mb-4 text-base font-bold text-white">{t('contactsTitle')}</h3>
            <div className="flex items-start gap-2.5 text-sm text-slate-300">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
              <div>
                <span className="block text-xs text-slate-400">{t('officePhone')}</span>
                <a href={officeTelHref} className="font-medium text-white hover:text-sky-300">
                  {settings.office_phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-sm text-slate-300">
              <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div>
                <span className="block text-xs text-slate-400">{t('mobilePhone')}</span>
                <a href={mobileTelHref} className="font-medium text-white hover:text-emerald-300">
                  {settings.mobile_phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-sm text-slate-300">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
              <div>
                <span className="block text-xs text-slate-400">{t('addressLabel')}</span>
                <span>{localizedAddress}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <a
                href={settings.telegram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-[#0088cc] px-3 text-xs font-semibold text-white hover:opacity-90"
              >
                Telegram
              </a>
              <a
                href={settings.whatsapp_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-[#25D366] px-3 text-xs font-semibold text-white hover:opacity-90"
              >
                WhatsApp
              </a>
              <a
                href={settings.kakao_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-[#FFE812] px-3 text-xs font-semibold text-[#1E293B] hover:opacity-90"
              >
                KakaoTalk
              </a>
            </div>
          </div>
        </div>

        {/* Medical Disclaimer */}
        <div className="mt-8 rounded-xl border border-slate-700 bg-slate-800/50 p-4 text-xs leading-relaxed text-slate-300">
          <strong className="text-white">{td('title')}: </strong>
          {td('text')}
        </div>

        {/* Bottom line */}
        <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>{t('copyright')}</p>
          <div className="flex items-center gap-4">
            <Link href="/partners" className="hover:text-white">
              {t('partnersLink')}
            </Link>
            <Link href="/privacy" className="hover:text-white">
              {t('privacyPolicy')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
