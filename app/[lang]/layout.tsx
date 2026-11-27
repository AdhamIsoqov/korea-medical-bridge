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

  const [messages, settings] = await Promise.all([
    getMessages(),
    getSiteSettingsSafe(),
  ]);

  return (
    <NextIntlClientProvider locale={lang} messages={messages}>
      <HtmlLangSync lang={lang} />
      <LeadModalProvider>
        <div className="flex min-h-screen flex-col">
          <Header />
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
