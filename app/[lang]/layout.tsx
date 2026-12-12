import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { isValidLocale } from '@/lib/i18n-helpers';
import { getSiteSettingsSafe } from '@/lib/site-settings';
import { LeadModalProvider } from '@/components/forms/LeadModalContext';
import { LeadModal } from '@/components/forms/LeadModal';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FloatingWidget } from '@/components/layout/FloatingWidget';
import { HtmlLangSync } from '@/components/layout/HtmlLangSync';
import { getTranslations } from 'next-intl/server';

export default async function LangLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  if (!isValidLocale(lang)) {
    notFound();
  }

  setRequestLocale(lang);

  const [messages, settings, tc] = await Promise.all([
    getMessages(),
    getSiteSettingsSafe(),
    getTranslations('common'),
  ]);

  return (
    <NextIntlClientProvider locale={lang} messages={messages}>
      <HtmlLangSync lang={lang} />
      <LeadModalProvider>
        <div className="flex min-h-screen flex-col">
          {/* Skip link: first focusable element on every page (M2.7) */}
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[var(--kmb-z-toast)] focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-kmb-sm focus:bg-primary focus:px-4 focus:text-[var(--kmb-color-on-primary)] focus:shadow-kmb-lg"
          >
            {tc('skipToContent')}
          </a>
          <Header phone={settings.office_phone} />
          <div className="flex flex-1 flex-col">{children}</div>
          <Footer lang={lang} settings={settings} />
        </div>
        <FloatingWidget
          telegramUrl={settings.telegram_url}
          whatsappUrl={settings.whatsapp_url}
          kakaoUrl={settings.kakao_url}
        />
        <LeadModal telegramUrl={settings.telegram_url} />
      </LeadModalProvider>
    </NextIntlClientProvider>
  );
}
