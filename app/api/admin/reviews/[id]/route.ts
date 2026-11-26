import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdminMutation, requireAdminSession } from '@/lib/auth';
import { reviewPatchSchema, reviewSchema } from '@/lib/admin-validators';
import { sanitizePlainText } from '@/lib/sanitize';
import { stringifyStringArray } from '@/lib/serializers';
import {
  handlePrismaError,
  normalizeArrayInput,
  normalizeYouTubeField,
  parsePositiveIntId,
  serializeReviewRecord,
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

  const record = await prisma.review.findUnique({ where: { id } });
  if (!record) {
    return NextResponse.json({ success: false, error: 'Topilmadi' }, { status: 404 });
  }

  return NextResponse.json({ success: true, review: serializeReviewRecord(record) });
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

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const r = parsed.data;
  const yt = normalizeYouTubeField(r.videoUrl);
  if (!yt.valid) {
    return NextResponse.json(
      {
        success: false,
        error: 'Validatsiya xatosi',
        errors: { videoUrl: 'Faqat haqiqiy YouTube havolasi ruxsat etiladi' },
      },
      { status: 422 }
    );
  }

  const parsedDate = r.reviewDate ? new Date(r.reviewDate) : undefined;
  const reviewDate = parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : undefined;

  try {
    const updated = await prisma.review.update({
      where: { id },
      data: {
        patientName: sanitizePlainText(r.patientName),
        isAnonymous: r.isAnonymous,
        country: sanitizePlainText(r.country),
        rating: r.rating,
        directionSlug: sanitizePlainText(r.directionSlug),
        resultImages: stringifyStringArray(normalizeArrayInput(r.resultImages).slice(0, 4)),
        videoUrl: yt.value,
        ...(reviewDate ? { reviewDate } : {}),
        isPublished: r.isPublished,
        sortOrder: r.sortOrder,
        reviewText_uz: sanitizePlainText(r.reviewText_uz),
        reviewText_ru: sanitizePlainText(r.reviewText_ru),
        reviewText_en: sanitizePlainText(r.reviewText_en),
        reviewText_ko: sanitizePlainText(r.reviewText_ko),
      },
    });

    return NextResponse.json({ success: true, review: serializeReviewRecord(updated) });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('PUT /api/admin/reviews/[id] error:', err);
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

  const parsed = reviewPatchSchema.safeParse(body);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const r = parsed.data;
  let videoPatch: { videoUrl?: string | null } = {};
  if (r.videoUrl !== undefined) {
    const yt = normalizeYouTubeField(r.videoUrl);
    if (!yt.valid) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validatsiya xatosi',
          errors: { videoUrl: 'Faqat haqiqiy YouTube havolasi ruxsat etiladi' },
        },
        { status: 422 }
      );
    }
    videoPatch = { videoUrl: yt.value };
  }

  let reviewDatePatch: { reviewDate?: Date } = {};
  if (r.reviewDate) {
    const parsedDate = new Date(r.reviewDate);
    if (!Number.isNaN(parsedDate.getTime())) {
      reviewDatePatch = { reviewDate: parsedDate };
    }
  }

  try {
    const updated = await prisma.review.update({
      where: { id },
      data: {
        ...(r.patientName !== undefined ? { patientName: sanitizePlainText(r.patientName) } : {}),
        ...(r.isAnonymous !== undefined ? { isAnonymous: r.isAnonymous } : {}),
        ...(r.country !== undefined ? { country: sanitizePlainText(r.country) } : {}),
        ...(r.rating !== undefined ? { rating: r.rating } : {}),
        ...(r.directionSlug !== undefined
          ? { directionSlug: sanitizePlainText(r.directionSlug) }
          : {}),
        ...(r.resultImages !== undefined
          ? { resultImages: stringifyStringArray(normalizeArrayInput(r.resultImages).slice(0, 4)) }
          : {}),
        ...videoPatch,
        ...reviewDatePatch,
        ...(r.isPublished !== undefined ? { isPublished: r.isPublished } : {}),
        ...(r.sortOrder !== undefined ? { sortOrder: r.sortOrder } : {}),
        ...(r.reviewText_uz !== undefined
          ? { reviewText_uz: sanitizePlainText(r.reviewText_uz) }
          : {}),
        ...(r.reviewText_ru !== undefined
          ? { reviewText_ru: sanitizePlainText(r.reviewText_ru) }
          : {}),
        ...(r.reviewText_en !== undefined
          ? { reviewText_en: sanitizePlainText(r.reviewText_en) }
          : {}),
        ...(r.reviewText_ko !== undefined
          ? { reviewText_ko: sanitizePlainText(r.reviewText_ko) }
          : {}),
      },
    });

    return NextResponse.json({ success: true, review: serializeReviewRecord(updated) });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('PATCH /api/admin/reviews/[id] error:', err);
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
    await prisma.review.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('DELETE /api/admin/reviews/[id] error:', err);
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 });
  }
}
