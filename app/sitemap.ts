import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';
import { DEFAULT_LOCALE, LOCALES } from '@/lib/i18n-helpers';
import { getSiteBaseUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const STATIC_PATHS = [
  '',
  '/directions',
  '/tariffs',
  '/library',
  '/reviews',
  '/about',
  '/partners',
  '/contact',
  '/privacy',
] as const;

function buildAlternates(baseUrl: string, subPath: string) {
  const languages: Record<string, string> = {};
  for (const locale of LOCALES) {
    languages[locale] = `${baseUrl}/${locale}${subPath}`;
  }
  languages['x-default'] = `${baseUrl}/${DEFAULT_LOCALE}${subPath}`;
  return { languages };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteBaseUrl();
  const now = new Date();

  const [directions, articles] = await Promise.all([
    prisma.direction.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
      orderBy: { sortOrder: 'asc' },
    }),
    prisma.article.findMany({
      where: { isPublished: true },
      select: { slug: true, updatedAt: true, publishedAt: true },
      orderBy: { publishedAt: 'desc' },
    }),
  ]);

  const entries: MetadataRoute.Sitemap = [];

  for (const subPath of STATIC_PATHS) {
    const alternates = buildAlternates(baseUrl, subPath);
    for (const locale of LOCALES) {
      entries.push({
        url: `${baseUrl}/${locale}${subPath}`,
        lastModified: now,
        changeFrequency: subPath === '' ? 'daily' : 'weekly',
        priority: subPath === '' ? 1.0 : 0.8,
        alternates,
      });
    }
  }

  for (const dir of directions) {
    const subPath = `/directions/${dir.slug}`;
    const alternates = buildAlternates(baseUrl, subPath);
    for (const locale of LOCALES) {
      entries.push({
        url: `${baseUrl}/${locale}${subPath}`,
        lastModified: dir.updatedAt,
        changeFrequency: 'weekly',
        priority: 0.8,
        alternates,
      });
    }
  }

  for (const art of articles) {
    const subPath = `/library/${art.slug}`;
    const alternates = buildAlternates(baseUrl, subPath);
    for (const locale of LOCALES) {
      entries.push({
        url: `${baseUrl}/${locale}${subPath}`,
        lastModified: art.updatedAt || art.publishedAt || now,
        changeFrequency: 'weekly',
        priority: 0.7,
        alternates,
      });
    }
  }

  return entries;
}
