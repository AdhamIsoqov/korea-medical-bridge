import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdminMutation, requireAdminSession } from '@/lib/auth';
import { reviewSchema } from '@/lib/admin-validators';
import { sanitizePlainText } from '@/lib/sanitize';
import { stringifyStringArray } from '@/lib/serializers';
import {
  handlePrismaError,
  normalizeArrayInput,
  normalizeYouTubeField,
  serializeReviewRecord,
  zodErrorResponse,
} from '@/lib/api-utils';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await requireAdminSession(req);
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const rows = await prisma.review.findMany({
    orderBy: [{ sortOrder: 'asc' }, { reviewDate: 'desc' }, { id: 'desc' }],
  });

  return NextResponse.json({
    success: true,
    reviews: rows.map(serializeReviewRecord),
  });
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

  const parsedDate = r.reviewDate ? new Date(r.reviewDate) : new Date();
  const reviewDate = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

  try {
    const created = await prisma.review.create({
      data: {
        patientName: sanitizePlainText(r.patientName),
        isAnonymous: r.isAnonymous,
        country: sanitizePlainText(r.country),
        rating: r.rating,
        directionSlug: sanitizePlainText(r.directionSlug),
        resultImages: stringifyStringArray(normalizeArrayInput(r.resultImages).slice(0, 4)),
        videoUrl: yt.value,
        reviewDate,
        isPublished: r.isPublished,
        sortOrder: r.sortOrder,
        reviewText_uz: sanitizePlainText(r.reviewText_uz),
        reviewText_ru: sanitizePlainText(r.reviewText_ru),
        reviewText_en: sanitizePlainText(r.reviewText_en),
        reviewText_ko: sanitizePlainText(r.reviewText_ko),
      },
    });

    return NextResponse.json(
      { success: true, review: serializeReviewRecord(created) },
      { status: 201 }
    );
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('POST /api/admin/reviews error:', err);
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 });
  }
}
