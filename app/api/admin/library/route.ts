import { NextRequest, NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { guardAdminMutation, requireAdminSession } from '@/lib/auth';
import { articleSchema } from '@/lib/admin-validators';
import { sanitizePlainText } from '@/lib/sanitize';
import {
  handlePrismaError,
  normalizeYouTubeField,
  sanitizeLocalizedHtmlFields,
  zodErrorResponse,
} from '@/lib/api-utils';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await requireAdminSession(req);
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category')?.trim() || '';
  const q = searchParams.get('q')?.trim() || '';

  const where: Prisma.ArticleWhereInput = {};
  if (category) {
    where.category = category;
  }
  if (q) {
    where.OR = [
      { title_uz: { contains: q } },
      { title_ru: { contains: q } },
      { title_en: { contains: q } },
      { slug: { contains: q } },
    ];
  }

  const articles = await prisma.article.findMany({
    where,
    orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
  });

  return NextResponse.json({ success: true, articles });
}

export async function POST(req: NextRequest) {
  const guard = await guardAdminMutation(req);
  if ('error' in guard) return guard.error;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Noto‘g‘ri JSON' }, { status: 400 });
  }

  const parsed = articleSchema.safeParse(body);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const a = parsed.data;
  const yt = normalizeYouTubeField(a.youtubeUrl);
  if (!yt.valid) {
    return NextResponse.json(
      {
        success: false,
        error: 'Validatsiya xatosi',
        errors: { youtubeUrl: 'Faqat haqiqiy YouTube havolasi ruxsat etiladi' },
      },
      { status: 422 }
    );
  }

  let publishedAt: Date | null = null;
  if (a.publishedAt) {
    const parsedDate = new Date(a.publishedAt);
    if (!Number.isNaN(parsedDate.getTime())) {
      publishedAt = parsedDate;
    }
  } else if (a.isPublished) {
    publishedAt = new Date();
  }

  try {
    const created = await prisma.article.create({
      data: {
        slug: a.slug,
        category: a.category,
        coverImage: sanitizePlainText(a.coverImage),
        youtubeUrl: yt.value,
        authorName: sanitizePlainText(a.authorName),
        isPublished: a.isPublished,
        publishedAt,
        title_uz: sanitizePlainText(a.title_uz),
        title_ru: sanitizePlainText(a.title_ru),
        title_en: sanitizePlainText(a.title_en),
        title_ko: sanitizePlainText(a.title_ko),
        metaTitle_uz: sanitizePlainText(a.metaTitle_uz),
        metaTitle_ru: sanitizePlainText(a.metaTitle_ru),
        metaTitle_en: sanitizePlainText(a.metaTitle_en),
        metaTitle_ko: sanitizePlainText(a.metaTitle_ko),
        metaDesc_uz: sanitizePlainText(a.metaDesc_uz),
        metaDesc_ru: sanitizePlainText(a.metaDesc_ru),
        metaDesc_en: sanitizePlainText(a.metaDesc_en),
        metaDesc_ko: sanitizePlainText(a.metaDesc_ko),
        ...sanitizeLocalizedHtmlFields(a),
      },
    });

    return NextResponse.json({ success: true, article: created }, { status: 201 });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('POST /api/admin/library error:', err);
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 });
  }
}
