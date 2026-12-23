import type { Metadata } from 'next';
import { DEFAULT_LOCALE, LOCALES, type Locale } from './i18n-helpers';

export const OG_LOCALE_MAP: Record<Locale, string> = {
  uz: 'uz_UZ',
  ru: 'ru_RU',
  en: 'en_US',
  ko: 'ko_KR',
};

export const SITE_BRAND_NAME = 'K-Travel Agency | Korea Medical Bridge (KMB)';
export const DEFAULT_OG_IMAGE = '/images/og-default.png';

export function getSiteBaseUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.BASE_URL ||
    'http://localhost:3000';
  return raw.trim().replace(/\/+$/, '');
}

export function truncateSeoText(text: string, maxLen: number): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  const sliced = cleaned.slice(0, maxLen - 1).trimEnd();
  const lastSpace = sliced.lastIndexOf(' ');
  if (lastSpace > Math.floor(maxLen * 0.6)) {
    return `${sliced.slice(0, lastSpace)}…`;
  }
  return `${sliced}…`;
}

export function toAbsoluteUrl(pathOrUrl: string): string {
  const baseUrl = getSiteBaseUrl();
  if (!pathOrUrl) return `${baseUrl}${DEFAULT_OG_IMAGE}`;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${baseUrl}${normalized}`;
}

export interface BuildPageMetadataOptions {
  lang: Locale;
  path?: string;
  title: string;
  description: string;
  ogType?: 'website' | 'article';
  ogImage?: string | null;
  publishedTime?: string | null;
}

export function buildPageMetadata({
  lang,
  path = '',
  title,
  description,
  ogType = 'website',
  ogImage,
  publishedTime,
}: BuildPageMetadataOptions): Metadata {
  const baseUrl = getSiteBaseUrl();
  const normPath = path ? (path.startsWith('/') ? path : `/${path}`) : '';
  const canonicalUrl = `${baseUrl}/${lang}${normPath}`;

  const safeTitle = truncateSeoText(title || SITE_BRAND_NAME, 60);
  const safeDesc = truncateSeoText(
    description ||
      'K-Travel Agency | Korea Medical Bridge (KMB) — official medical tourism coordinator in South Korea.',
    160
  );
  const resolvedOgImage = toAbsoluteUrl(
    ogImage && ogImage.trim().length > 0 ? ogImage.trim() : DEFAULT_OG_IMAGE
  );

  const languages: Record<string, string> = {};
  for (const l of LOCALES) {
    languages[l] = `${baseUrl}/${l}${normPath}`;
  }
  languages['x-default'] = `${baseUrl}/${DEFAULT_LOCALE}${normPath}`;

  return {
    title: safeTitle,
    description: safeDesc,
    alternates: {
      canonical: canonicalUrl,
      languages,
    },
    openGraph: {
      title: safeTitle,
      description: safeDesc,
      url: canonicalUrl,
      siteName: SITE_BRAND_NAME,
      locale: OG_LOCALE_MAP[lang],
      type: ogType,
      images: [
        {
          url: resolvedOgImage,
          width: 1200,
          height: 630,
          alt: safeTitle,
        },
      ],
      ...(ogType === 'article' && publishedTime
        ? { publishedTime }
        : {}),
    },
  };
}
