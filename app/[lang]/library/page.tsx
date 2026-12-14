import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { prisma } from '@/lib/prisma';
import {
  formatLocalizedDate,
  getLocalizedField,
  isValidLocale,
  type Locale,
} from '@/lib/i18n-helpers';
import { sanitizePlainText } from '@/lib/sanitize';
import { buildPageMetadata } from '@/lib/seo';
import { PageHero } from '@/components/sections/PageHero';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Container } from '@/components/ui/Container';
import {
  LibraryCatalog,
  type SerializedArticleCard,
} from '@/components/public/LibraryCatalog';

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
    path: '/library',
    title: ts('libraryTitle'),
    description: ts('libraryDesc'),
    ogType: 'website',
  });
}

export default async function LibraryPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) {
    notFound();
  }

  setRequestLocale(lang);

  const [t, tn, sp, articles] = await Promise.all([
    getTranslations('library'),
    getTranslations('nav'),
    searchParams,
    prisma.article.findMany({
      where: { isPublished: true },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
    }),
  ]);

  const serialized: SerializedArticleCard[] = articles.map((art) => {
    const title = getLocalizedField(art, 'title', lang);
    const plainBody = sanitizePlainText(getLocalizedField(art, 'body', lang));
    const wordCount = plainBody ? plainBody.split(/\s+/).filter(Boolean).length : 0;
    const readTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));
    const excerpt =
      plainBody.length > 100 ? `${plainBody.slice(0, 100).trimEnd()}...` : plainBody;
    const publishedDate = art.publishedAt || art.createdAt;

    return {
      id: art.id,
      slug: art.slug,
      category: art.category,
      coverImage: art.coverImage || '/images/library/checkup-guide.webp',
      hasVideo: art.category === 'video' || Boolean(art.youtubeUrl),
      title,
      excerpt,
      searchText: plainBody,
      publishedAtLabel: formatLocalizedDate(publishedDate, lang as Locale),
      readTimeMinutes,
    };
  });

  return (
    <main id="main" className="flex-1">
      {/* Breadcrumbs (M4.4) — light strip directly above the hero, identical
          placement on all four T6-A pages */}
      <Container className="pt-4">
        <Breadcrumbs
          items={[
            { label: tn('home'), href: `/${lang}` },
            { label: t('title') },
          ]}
        />
      </Container>

      {/* Hero (M4.4 — plan 19.4 tone="light", single h1 owner) */}
      <PageHero tone="light" title={t('title')} description={t('subtitle')} />

      <section className="bg-[#F0F9FF] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <LibraryCatalog
            articles={serialized}
            initialCategory={sp.category || 'all'}
            initialQuery={sp.q || ''}
          />
        </div>
      </section>
    </main>
  );
}
