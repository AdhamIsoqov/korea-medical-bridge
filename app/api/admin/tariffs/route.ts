import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdminMutation, requireAdminSession } from '@/lib/auth';
import { tariffSchema } from '@/lib/admin-validators';
import { sanitizePlainText } from '@/lib/sanitize';
import { stringifyStringArray } from '@/lib/serializers';
import {
  handlePrismaError,
  normalizeArrayInput,
  serializeTariffRecord,
  zodErrorResponse,
} from '@/lib/api-utils';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await requireAdminSession(req);
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const rows = await prisma.tariff.findMany({
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
  });

  return NextResponse.json({
    success: true,
    tariffs: rows.map(serializeTariffRecord),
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

  const parsed = tariffSchema.safeParse(body);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const t = parsed.data;
  try {
    const created = await prisma.tariff.create({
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

    return NextResponse.json(
      { success: true, tariff: serializeTariffRecord(created) },
      { status: 201 }
    );
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('POST /api/admin/tariffs error:', err);
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 });
  }
}
