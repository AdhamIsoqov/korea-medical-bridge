import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdminMutation, requireAdminSession } from '@/lib/auth';
import { tariffPatchSchema, tariffSchema } from '@/lib/admin-validators';
import { sanitizePlainText } from '@/lib/sanitize';
import { stringifyStringArray } from '@/lib/serializers';
import {
  handlePrismaError,
  normalizeArrayInput,
  parsePositiveIntId,
  serializeTariffRecord,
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

  const record = await prisma.tariff.findUnique({ where: { id } });
  if (!record) {
    return NextResponse.json({ success: false, error: 'Topilmadi' }, { status: 404 });
  }

  return NextResponse.json({ success: true, tariff: serializeTariffRecord(record) });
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

  const parsed = tariffSchema.safeParse(body);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const t = parsed.data;
  try {
    const updated = await prisma.tariff.update({
      where: { id },
      data: {
        sortOrder: t.sortOrder,
        isPopular: t.isPopular,
        isActive: t.isActive,
        name_uz: sanitizePlainText(t.name_uz),
        name_ru: sanitizePlainText(t.name_ru),
        name_en: sanitizePlainText(t.name_en),
        name_ko: sanitizePlainText(t.name_ko),
        desc_uz: sanitizePlainText(t.desc_uz),
        desc_ru: sanitizePlainText(t.desc_ru),
        desc_en: sanitizePlainText(t.desc_en),
        desc_ko: sanitizePlainText(t.desc_ko),
        included_uz: stringifyStringArray(normalizeArrayInput(t.included_uz)),
        included_ru: stringifyStringArray(normalizeArrayInput(t.included_ru)),
        included_en: stringifyStringArray(normalizeArrayInput(t.included_en)),
        included_ko: stringifyStringArray(normalizeArrayInput(t.included_ko)),
        excluded_uz: stringifyStringArray(normalizeArrayInput(t.excluded_uz)),
        excluded_ru: stringifyStringArray(normalizeArrayInput(t.excluded_ru)),
        excluded_en: stringifyStringArray(normalizeArrayInput(t.excluded_en)),
        excluded_ko: stringifyStringArray(normalizeArrayInput(t.excluded_ko)),
        duration_uz: sanitizePlainText(t.duration_uz),
        duration_ru: sanitizePlainText(t.duration_ru),
        duration_en: sanitizePlainText(t.duration_en),
        duration_ko: sanitizePlainText(t.duration_ko),
        priceNote_uz: sanitizePlainText(t.priceNote_uz),
        priceNote_ru: sanitizePlainText(t.priceNote_ru),
        priceNote_en: sanitizePlainText(t.priceNote_en),
        priceNote_ko: sanitizePlainText(t.priceNote_ko),
      },
    });

    return NextResponse.json({ success: true, tariff: serializeTariffRecord(updated) });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('PUT /api/admin/tariffs/[id] error:', err);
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

  const parsed = tariffPatchSchema.safeParse(body);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const t = parsed.data;
  try {
    const updated = await prisma.tariff.update({
      where: { id },
      data: {
        ...(t.sortOrder !== undefined ? { sortOrder: t.sortOrder } : {}),
        ...(t.isPopular !== undefined ? { isPopular: t.isPopular } : {}),
        ...(t.isActive !== undefined ? { isActive: t.isActive } : {}),
        ...(t.name_uz !== undefined ? { name_uz: sanitizePlainText(t.name_uz) } : {}),
        ...(t.name_ru !== undefined ? { name_ru: sanitizePlainText(t.name_ru) } : {}),
        ...(t.name_en !== undefined ? { name_en: sanitizePlainText(t.name_en) } : {}),
        ...(t.name_ko !== undefined ? { name_ko: sanitizePlainText(t.name_ko) } : {}),
        ...(t.desc_uz !== undefined ? { desc_uz: sanitizePlainText(t.desc_uz) } : {}),
        ...(t.desc_ru !== undefined ? { desc_ru: sanitizePlainText(t.desc_ru) } : {}),
        ...(t.desc_en !== undefined ? { desc_en: sanitizePlainText(t.desc_en) } : {}),
        ...(t.desc_ko !== undefined ? { desc_ko: sanitizePlainText(t.desc_ko) } : {}),
        ...(t.included_uz !== undefined
          ? { included_uz: stringifyStringArray(normalizeArrayInput(t.included_uz)) }
          : {}),
        ...(t.included_ru !== undefined
          ? { included_ru: stringifyStringArray(normalizeArrayInput(t.included_ru)) }
          : {}),
        ...(t.included_en !== undefined
          ? { included_en: stringifyStringArray(normalizeArrayInput(t.included_en)) }
          : {}),
        ...(t.included_ko !== undefined
          ? { included_ko: stringifyStringArray(normalizeArrayInput(t.included_ko)) }
          : {}),
        ...(t.excluded_uz !== undefined
          ? { excluded_uz: stringifyStringArray(normalizeArrayInput(t.excluded_uz)) }
          : {}),
        ...(t.excluded_ru !== undefined
          ? { excluded_ru: stringifyStringArray(normalizeArrayInput(t.excluded_ru)) }
          : {}),
        ...(t.excluded_en !== undefined
          ? { excluded_en: stringifyStringArray(normalizeArrayInput(t.excluded_en)) }
          : {}),
        ...(t.excluded_ko !== undefined
          ? { excluded_ko: stringifyStringArray(normalizeArrayInput(t.excluded_ko)) }
          : {}),
        ...(t.duration_uz !== undefined ? { duration_uz: sanitizePlainText(t.duration_uz) } : {}),
        ...(t.duration_ru !== undefined ? { duration_ru: sanitizePlainText(t.duration_ru) } : {}),
        ...(t.duration_en !== undefined ? { duration_en: sanitizePlainText(t.duration_en) } : {}),
        ...(t.duration_ko !== undefined ? { duration_ko: sanitizePlainText(t.duration_ko) } : {}),
        ...(t.priceNote_uz !== undefined ? { priceNote_uz: sanitizePlainText(t.priceNote_uz) } : {}),
        ...(t.priceNote_ru !== undefined ? { priceNote_ru: sanitizePlainText(t.priceNote_ru) } : {}),
        ...(t.priceNote_en !== undefined ? { priceNote_en: sanitizePlainText(t.priceNote_en) } : {}),
        ...(t.priceNote_ko !== undefined ? { priceNote_ko: sanitizePlainText(t.priceNote_ko) } : {}),
      },
    });

    return NextResponse.json({ success: true, tariff: serializeTariffRecord(updated) });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('PATCH /api/admin/tariffs/[id] error:', err);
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
    await prisma.tariff.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('DELETE /api/admin/tariffs/[id] error:', err);
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 });
  }
}
