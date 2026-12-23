import type { Metadata } from 'next';
import { Inter, Noto_Sans_KR } from 'next/font/google';
import { headers } from 'next/headers';
import './globals.css';
import { isValidLocale } from '@/lib/i18n-helpers';
import { getSiteBaseUrl } from '@/lib/seo';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const notoSansKr = Noto_Sans_KR({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-korean',
  preload: false,
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteBaseUrl()),
  title: 'K-Travel Agency | Korea Medical Bridge (KMB)',
  description:
    'Officially registered medical tourism agency in South Korea coordinating health check-ups, treatments, and multilingual medical interpretation.',
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headerStore = await headers();
  const headerLocale = headerStore.get('x-next-intl-locale');
  // Only routes outside /[lang] (admin panel, root 404) lack the header; their UI is in Uzbek.
  const resolvedLocale = isValidLocale(headerLocale) ? headerLocale : 'uz';

  return (
    <html
      lang={resolvedLocale}
      suppressHydrationWarning
      className={`${inter.variable} ${notoSansKr.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-white text-[#1E293B] antialiased">
        {children}
      </body>
    </html>
  );
}
