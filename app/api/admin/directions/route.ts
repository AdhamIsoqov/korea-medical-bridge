import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdminMutation, requireAdminSession } from '@/lib/auth';
import { directionReorderSchema, directionSchema } from '@/lib/admin-validators';
import { sanitizePlainText } from '@/lib/sanitize';
import {
  handlePrismaError,
  sanitizeLocalizedHtmlFields,
  serializeDirectionRecord,
  serializeDocsListFields,
  serializeFaqsField,
  zodErrorResponse,
} from '@/lib/api-utils';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await requireAdminSession(req);
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const rows = await prisma.direction.findMany({
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
  });

  return NextResponse.json({
    success: true,
    directions: rows.map(serializeDirectionRecord),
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

  const parsed = directionSchema.safeParse(body);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const d = parsed.data;
  try {
    const created = await prisma.direction.create({
      data: {
        slug: d.slug,
        coverImage: sanitizePlainText(d.coverImage),
        sortOrder: d.sortOrder,
        isActive: d.isActive,
        name_uz: sanitizePlainText(d.name_uz),
        name_ru: sanitizePlainText(d.name_ru),
        name_en: sanitizePlainText(d.name_en),
        name_ko: sanitizePlainText(d.name_ko),
        shortDesc_uz: sanitizePlainText(d.shortDesc_uz),
        shortDesc_ru: sanitizePlainText(d.shortDesc_ru),
        shortDesc_en: sanitizePlainText(d.shortDesc_en),
        shortDesc_ko: sanitizePlainText(d.shortDesc_ko),
        metaTitle_uz: sanitizePlainText(d.metaTitle_uz),
        metaTitle_ru: sanitizePlainText(d.metaTitle_ru),
        metaTitle_en: sanitizePlainText(d.metaTitle_en),
        metaTitle_ko: sanitizePlainText(d.metaTitle_ko),
        metaDesc_uz: sanitizePlainText(d.metaDesc_uz),
        metaDesc_ru: sanitizePlainText(d.metaDesc_ru),
        metaDesc_en: sanitizePlainText(d.metaDesc_en),
        metaDesc_ko: sanitizePlainText(d.metaDesc_ko),
        ...sanitizeLocalizedHtmlFields(d),
        ...serializeDocsListFields(d),
        ...serializeFaqsField(d.faqs),
      },
    });

    return NextResponse.json(
      { success: true, direction: serializeDirectionRecord(created) },
      { status: 201 }
    );
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('POST /api/admin/directions error:', err);
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const guard = await guardAdminMutation(req);
  if ('error' in guard) return guard.error;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Noto‘g‘ri JSON' }, { status: 400 });
  }

  const parsed = directionReorderSchema.safeParse(body);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const updates =
    'items' in parsed.data
      ? parsed.data.items
      : parsed.data.orderedIds.map((id, idx) => ({ id, sortOrder: idx + 1 }));

  try {
    await prisma.$transaction(
      updates.map((item) =>
        prisma.direction.update({
          where: { id: item.id },
          data: { sortOrder: item.sortOrder },
        })
      )
    );

    const rows = await prisma.direction.findMany({
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });

    return NextResponse.json({
      success: true,
      directions: rows.map(serializeDirectionRecord),
    });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('PATCH /api/admin/directions error:', err);
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 });
  }
}
