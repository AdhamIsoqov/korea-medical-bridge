import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdminMutation, requireAdminSession } from '@/lib/auth';
import { directionPatchSchema, directionSchema } from '@/lib/admin-validators';
import { sanitizePlainText } from '@/lib/sanitize';
import {
  handlePrismaError,
  parsePositiveIntId,
  sanitizeLocalizedHtmlFields,
  serializeDirectionRecord,
  serializeDocsListFields,
  serializeFaqsField,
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

  const record = await prisma.direction.findUnique({ where: { id } });
  if (!record) {
    return NextResponse.json({ success: false, error: 'Topilmadi' }, { status: 404 });
  }

  return NextResponse.json({ success: true, direction: serializeDirectionRecord(record) });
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

  const parsed = directionSchema.safeParse(body);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const d = parsed.data;
  try {
    const updated = await prisma.direction.update({
      where: { id },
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

    return NextResponse.json({ success: true, direction: serializeDirectionRecord(updated) });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('PUT /api/admin/directions/[id] error:', err);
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

  const parsed = directionPatchSchema.safeParse(body);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const d = parsed.data;
  try {
    const updated = await prisma.direction.update({
      where: { id },
      data: {
        ...(d.slug !== undefined ? { slug: d.slug } : {}),
        ...(d.coverImage !== undefined ? { coverImage: sanitizePlainText(d.coverImage) } : {}),
        ...(d.sortOrder !== undefined ? { sortOrder: d.sortOrder } : {}),
        ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
        ...(d.name_uz !== undefined ? { name_uz: sanitizePlainText(d.name_uz) } : {}),
        ...(d.name_ru !== undefined ? { name_ru: sanitizePlainText(d.name_ru) } : {}),
        ...(d.name_en !== undefined ? { name_en: sanitizePlainText(d.name_en) } : {}),
        ...(d.name_ko !== undefined ? { name_ko: sanitizePlainText(d.name_ko) } : {}),
        ...(d.shortDesc_uz !== undefined ? { shortDesc_uz: sanitizePlainText(d.shortDesc_uz) } : {}),
        ...(d.shortDesc_ru !== undefined ? { shortDesc_ru: sanitizePlainText(d.shortDesc_ru) } : {}),
        ...(d.shortDesc_en !== undefined ? { shortDesc_en: sanitizePlainText(d.shortDesc_en) } : {}),
        ...(d.shortDesc_ko !== undefined ? { shortDesc_ko: sanitizePlainText(d.shortDesc_ko) } : {}),
        ...(d.metaTitle_uz !== undefined ? { metaTitle_uz: sanitizePlainText(d.metaTitle_uz) } : {}),
        ...(d.metaTitle_ru !== undefined ? { metaTitle_ru: sanitizePlainText(d.metaTitle_ru) } : {}),
        ...(d.metaTitle_en !== undefined ? { metaTitle_en: sanitizePlainText(d.metaTitle_en) } : {}),
        ...(d.metaTitle_ko !== undefined ? { metaTitle_ko: sanitizePlainText(d.metaTitle_ko) } : {}),
        ...(d.metaDesc_uz !== undefined ? { metaDesc_uz: sanitizePlainText(d.metaDesc_uz) } : {}),
        ...(d.metaDesc_ru !== undefined ? { metaDesc_ru: sanitizePlainText(d.metaDesc_ru) } : {}),
        ...(d.metaDesc_en !== undefined ? { metaDesc_en: sanitizePlainText(d.metaDesc_en) } : {}),
        ...(d.metaDesc_ko !== undefined ? { metaDesc_ko: sanitizePlainText(d.metaDesc_ko) } : {}),
        ...sanitizeLocalizedHtmlFields(d),
        ...serializeDocsListFields(d),
        ...serializeFaqsField(d.faqs),
      },
    });

    return NextResponse.json({ success: true, direction: serializeDirectionRecord(updated) });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('PATCH /api/admin/directions/[id] error:', err);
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
    await prisma.direction.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('DELETE /api/admin/directions/[id] error:', err);
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 });
  }
}
