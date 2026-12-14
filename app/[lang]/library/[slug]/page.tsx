import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowRight, Calendar, Clock, ExternalLink, User } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { prisma } from '@/lib/prisma';
import {
  formatLocalizedDate,
  getLocalizedField,
  isValidLocale,
  type Locale,
} from '@/lib/i18n-helpers';
import {
  getYouTubeNoCookieUrl,
  sanitizeHtmlContent,
  sanitizePlainText,
} from '@/lib/sanitize';
import { buildPageMetadata, getSiteBaseUrl, toAbsoluteUrl } from '@/lib/seo';
import { JsonLd } from '@/components/seo/JsonLd';
import { PageHero } from '@/components/sections/PageHero';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Container } from '@/components/ui/Container';
import { OpenModalButton } from '@/components/public/OpenModalButton';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isValidLocale(lang)) return {};

  const article = await prisma.article.findFirst({
    where: { slug, isPublished: true },
  });
  if (!article) return {};

  const title = getLocalizedField(article, 'title', lang);
  const plainBody = sanitizePlainText(getLocalizedField(article, 'body', lang));
  const metaTitle = getLocalizedField(article, 'metaTitle', lang) || `${title} | KMB`;
  const metaDesc =
    getLocalizedField(article, 'metaDesc', lang) || plainBody.slice(0, 160);
  const publishedTime = (article.publishedAt || article.createdAt).toISOString();

  return buildPageMetadata({
    lang,
    path: `/library/${slug}`,
    title: metaTitle,
    description: metaDesc,
    ogType: 'article',
    ogImage: article.coverImage || '/images/library/checkup-guide.webp',
    publishedTime,
  });
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!isValidLocale(lang)) {
    notFound();
  }

  setRequestLocale(lang);

  const article = await prisma.article.findFirst({
    where: { slug, isPublished: true },
  });

  if (!article) {
    notFound();
  }

  const [t, tn, tc, relatedArticles] = await Promise.all([
    getTranslations('library'),
    getTranslations('nav'),
    getTranslations('common'),
    prisma.article.findMany({
      where: { isPublished: true, slug: { not: slug } },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      take: 3,
    }),
  ]);

  const title = getLocalizedField(article, 'title', lang);
  const rawBody = getLocalizedField(article, 'body', lang);
  const sanitizedBody = sanitizeHtmlContent(rawBody);
  const plainBody = sanitizePlainText(rawBody);
  const wordCount = plainBody ? plainBody.split(/\s+/).filter(Boolean).length : 0;
  const readTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));
  const publishedDate = article.publishedAt || article.createdAt;
  const dateLabel = formatLocalizedDate(publishedDate, lang as Locale);
  const youtubeEmbedUrl = getYouTubeNoCookieUrl(article.youtubeUrl);

  const catKey =
    article.category === 'advice' ||
    article.category === 'video' ||
    article.category === 'travel-guide'
      ? article.category
      : 'article';

  const baseUrl = getSiteBaseUrl();
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    datePublished: publishedDate.toISOString(),
    dateModified: article.updatedAt.toISOString(),
    image: toAbsoluteUrl(article.coverImage || '/images/library/checkup-guide.webp'),
    mainEntityOfPage: `${baseUrl}/${lang}/library/${slug}`,
    author: {
      '@type': 'Organization',
      name: article.authorName || 'K-Travel Agency | Korea Medical Bridge (KMB)',
    },
    publisher: {
      '@type': 'Organization',
      name: 'K-Travel Agency | Korea Medical Bridge (KMB)',
      logo: {
        '@type': 'ImageObject',
        url: toAbsoluteUrl('/images/logo-dark.svg'),
      },
    },
  };

  return (
    <>
      <JsonLd data={articleJsonLd} />
      <main id="main" className="flex-1">

      {/* Breadcrumbs (M4.5) — light strip directly above the hero, identical
          placement on all four T6-A pages. Final crumb = localized DB title. */}
      <Container className="pt-4">
        <Breadcrumbs
          items={[
            { label: tn('home'), href: `/${lang}` },
            { label: tn('library'), href: `/${lang}/library` },
            { label: title },
          ]}
        />
      </Container>

      {/* Hero (M4.5 — plan 19.4 tone="media", single h1 owner). Category chip
          becomes the eyebrow; DB coverImages are branded text tiles →
          `imageTone="texture"` (aria-hidden, ~0.18 opacity + navy duotone
          veil). No coverImage → plain navy band fallback. */}
      <PageHero
        tone="media"
        eyebrow={t(`categories.${catKey}`)}
        title={title}
        bleedImage={article.coverImage || undefined}
        imageTone={article.coverImage ? 'texture' : undefined}
        className="bg-primary"
      />

      <article className="bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          {/* Meta row (kept on the light body — date / read time / author) */}
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-[#0284C7]" />
              <span>{dateLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[#0284C7]" />
              <span>{tc('minutesRead', { count: readTimeMinutes })}</span>
            </span>
            {article.authorName ? (
              <span className="inline-flex items-center gap-1.5">
                <User className="h-4 w-4 text-[#0284C7]" />
                <span>
                  {t('authorLabel')}: {article.authorName}
                </span>
              </span>
            ) : null}
          </div>

          {/* Cover Image */}
          {article.coverImage ? (
            <div className="relative mt-6 aspect-video max-h-[420px] w-full overflow-hidden rounded-2xl border border-slate-100 bg-slate-100">
              <Image
                src={article.coverImage}
                alt={title}
                fill
                priority
                sizes="(max-width: 896px) 100vw, 896px"
                className="object-cover"
              />
            </div>
          ) : null}

          {/* YouTube NoCookie Video Block */}
          {youtubeEmbedUrl ? (
            <div className="mt-8 space-y-3">
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 bg-black shadow-sm">
                <iframe
                  src={youtubeEmbedUrl}
                  title={title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
              {article.youtubeUrl ? (
                <a
                  href={article.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>{t('watchOnYoutube')}</span>
                </a>
              ) : null}
            </div>
          ) : null}

          {/* Rich Text Body */}
          <div className="prose prose-slate prose-lg mt-8 max-w-[720px] leading-[1.75] prose-headings:text-[#1E293B] prose-a:text-[#1D4ED8]">
            <div dangerouslySetInnerHTML={{ __html: sanitizedBody }} />
          </div>

          {/* Consultation CTA */}
          <div className="mt-12 rounded-2xl bg-gradient-to-r from-[#1D4ED8] to-[#0284C7] p-6 text-white sm:p-8">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold sm:text-2xl">{t('ctaTitle')}</h2>
                <p className="mt-1 text-sm text-sky-100 sm:text-base">{t('ctaText')}</p>
              </div>
              <OpenModalButton
                label={t('ctaBtn')}
                sourcePage={`library/${slug}`}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg bg-[#059669] px-6 py-3 text-sm font-semibold text-white hover:bg-[#047857] transition-colors cursor-pointer"
              />
            </div>
          </div>
        </div>
      </article>

      {/* Related Articles */}
      {relatedArticles.length > 0 ? (
        <section className="bg-[#F0F9FF] py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-6 text-2xl font-bold text-[#1E293B]">
              {t('relatedTitle')}
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {relatedArticles.map((rel) => {
                const rTitle = getLocalizedField(rel, 'title', lang);
                const rDate = formatLocalizedDate(
                  rel.publishedAt || rel.createdAt,
                  lang as Locale
                );
                return (
                  <Link
                    key={rel.id}
                    href={`/library/${rel.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-xs transition-shadow hover:shadow-md"
                  >
                    <div className="relative aspect-video w-full bg-slate-100">
                      <Image
                        src={rel.coverImage || '/images/library/checkup-guide.webp'}
                        alt={rTitle}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="line-clamp-2 flex-1 text-lg font-bold text-[#1E293B] group-hover:text-[#1D4ED8]">
                        {rTitle}
                      </h3>
                      <div className="mt-4 flex items-center justify-between text-xs text-[#64748B]">
                        <span>{rDate}</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8]">
                          <span>{t('readBtn')}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}
      </main>
    </>
  );
}
