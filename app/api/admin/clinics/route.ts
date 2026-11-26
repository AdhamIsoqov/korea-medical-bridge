import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdminMutation, requireAdminSession } from '@/lib/auth';
import { clinicSchema } from '@/lib/admin-validators';
import { sanitizePlainText } from '@/lib/sanitize';
import { stringifyStringArray } from '@/lib/serializers';
import {
  handlePrismaError,
  normalizeArrayInput,
  serializeClinicRecord,
  zodErrorResponse,
} from '@/lib/api-utils';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await requireAdminSession(req);
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const rows = await prisma.clinic.findMany({
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
  });

  return NextResponse.json({
    success: true,
    clinics: rows.map(serializeClinicRecord),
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

  const parsed = clinicSchema.safeParse(body);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const c = parsed.data;
  try {
    const created = await prisma.clinic.create({
      data: {
        name: sanitizePlainText(c.name),
        logo: sanitizePlainText(c.logo),
        websiteUrl: c.websiteUrl ? sanitizePlainText(c.websiteUrl) : null,
        directionSlugs: stringifyStringArray(normalizeArrayInput(c.directionSlugs)),
        sortOrder: c.sortOrder,
        isActive: c.isActive,
        city_uz: sanitizePlainText(c.city_uz),
        city_ru: sanitizePlainText(c.city_ru),
        city_en: sanitizePlainText(c.city_en),
        city_ko: sanitizePlainText(c.city_ko),
        desc_uz: sanitizePlainText(c.desc_uz),
        desc_ru: sanitizePlainText(c.desc_ru),
        desc_en: sanitizePlainText(c.desc_en),
        desc_ko: sanitizePlainText(c.desc_ko),
      },
    });

    return NextResponse.json(
      { success: true, clinic: serializeClinicRecord(created) },
      { status: 201 }
    );
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('POST /api/admin/clinics error:', err);
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 });
  }
}
