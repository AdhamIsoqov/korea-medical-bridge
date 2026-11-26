import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdminMutation, requireAdminSession } from '@/lib/auth';
import { articlePatchSchema, articleSchema } from '@/lib/admin-validators';
import { sanitizePlainText } from '@/lib/sanitize';
import {
  handlePrismaError,
  normalizeYouTubeField,
  parsePositiveIntId,
  sanitizeLocalizedHtmlFields,
  zodErrorResponse,
} from '@/lib/api-utils';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession(req);
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) {
    return NextResponse.json({ success: false, error: 'Noto‘g‘ri ID' }, { status: 400 });
  }

  const article = await prisma.article.findUnique({ where: { id } });
  if (!article) {
    return NextResponse.json({ success: false, error: 'Topilmadi' }, { status: 404 });
  }

  return NextResponse.json({ success: true, article });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await guardAdminMutation(req);
  if ('error' in guard) return guard.error;

  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) {
    return NextResponse.json({ success: false, error: 'Noto‘g‘ri ID' }, { status: 400 });
  }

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

  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ success: false, error: 'Topilmadi' }, { status: 404 });
  }

  let publishedAt = existing.publishedAt;
  if (a.publishedAt) {
    const parsedDate = new Date(a.publishedAt);
    if (!Number.isNaN(parsedDate.getTime())) {
      publishedAt = parsedDate;
    }
  } else if (a.publishedAt === null) {
    publishedAt = null;
  } else if (a.isPublished && !publishedAt) {
    publishedAt = new Date();
  }

  try {
    const updated = await prisma.article.update({
      where: { id },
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

    return NextResponse.json({ success: true, article: updated });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('PUT /api/admin/library/[id] error:', err);
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await guardAdminMutation(req);
  if ('error' in guard) return guard.error;

  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) {
    return NextResponse.json({ success: false, error: 'Noto‘g‘ri ID' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Noto‘g‘ri JSON' }, { status: 400 });
  }

  const parsed = articlePatchSchema.safeParse(body);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const a = parsed.data;
  let youtubePatch: { youtubeUrl?: string | null } = {};
  if (a.youtubeUrl !== undefined) {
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
    youtubePatch = { youtubeUrl: yt.value };
  }

  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ success: false, error: 'Topilmadi' }, { status: 404 });
  }

  let publishedAtPatch: { publishedAt?: Date | null } = {};
  if (a.publishedAt !== undefined) {
    if (a.publishedAt === null) {
      publishedAtPatch = { publishedAt: null };
    } else {
      const parsedDate = new Date(a.publishedAt);
      if (!Number.isNaN(parsedDate.getTime())) {
        publishedAtPatch = { publishedAt: parsedDate };
      }
    }
  } else if (a.isPublished === true && !existing.publishedAt) {
    publishedAtPatch = { publishedAt: new Date() };
  }

  try {
    const updated = await prisma.article.update({
      where: { id },
      data: {
        ...(a.slug !== undefined ? { slug: a.slug } : {}),
        ...(a.category !== undefined ? { category: a.category } : {}),
        ...(a.coverImage !== undefined ? { coverImage: sanitizePlainText(a.coverImage) } : {}),
        ...youtubePatch,
        ...(a.authorName !== undefined ? { authorName: sanitizePlainText(a.authorName) } : {}),
        ...(a.isPublished !== undefined ? { isPublished: a.isPublished } : {}),
        ...publishedAtPatch,
        ...(a.title_uz !== undefined ? { title_uz: sanitizePlainText(a.title_uz) } : {}),
        ...(a.title_ru !== undefined ? { title_ru: sanitizePlainText(a.title_ru) } : {}),
        ...(a.title_en !== undefined ? { title_en: sanitizePlainText(a.title_en) } : {}),
        ...(a.title_ko !== undefined ? { title_ko: sanitizePlainText(a.title_ko) } : {}),
        ...(a.metaTitle_uz !== undefined ? { metaTitle_uz: sanitizePlainText(a.metaTitle_uz) } : {}),
        ...(a.metaTitle_ru !== undefined ? { metaTitle_ru: sanitizePlainText(a.metaTitle_ru) } : {}),
        ...(a.metaTitle_en !== undefined ? { metaTitle_en: sanitizePlainText(a.metaTitle_en) } : {}),
        ...(a.metaTitle_ko !== undefined ? { metaTitle_ko: sanitizePlainText(a.metaTitle_ko) } : {}),
        ...(a.metaDesc_uz !== undefined ? { metaDesc_uz: sanitizePlainText(a.metaDesc_uz) } : {}),
        ...(a.metaDesc_ru !== undefined ? { metaDesc_ru: sanitizePlainText(a.metaDesc_ru) } : {}),
        ...(a.metaDesc_en !== undefined ? { metaDesc_en: sanitizePlainText(a.metaDesc_en) } : {}),
        ...(a.metaDesc_ko !== undefined ? { metaDesc_ko: sanitizePlainText(a.metaDesc_ko) } : {}),
        ...sanitizeLocalizedHtmlFields(a),
      },
    });

    return NextResponse.json({ success: true, article: updated });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('PATCH /api/admin/library/[id] error:', err);
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await guardAdminMutation(req);
  if ('error' in guard) return guard.error;

  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) {
    return NextResponse.json({ success: false, error: 'Noto‘g‘ri ID' }, { status: 400 });
  }

  try {
    await prisma.article.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('DELETE /api/admin/library/[id] error:', err);
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 });
  }
}
