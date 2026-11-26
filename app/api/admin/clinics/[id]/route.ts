import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdminMutation, requireAdminSession } from '@/lib/auth';
import { clinicPatchSchema, clinicSchema } from '@/lib/admin-validators';
import { sanitizePlainText } from '@/lib/sanitize';
import { stringifyStringArray } from '@/lib/serializers';
import {
  handlePrismaError,
  normalizeArrayInput,
  parsePositiveIntId,
  serializeClinicRecord,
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

  const record = await prisma.clinic.findUnique({ where: { id } });
  if (!record) {
    return NextResponse.json({ success: false, error: 'Topilmadi' }, { status: 404 });
  }

  return NextResponse.json({ success: true, clinic: serializeClinicRecord(record) });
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

  const parsed = clinicSchema.safeParse(body);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const c = parsed.data;
  try {
    const updated = await prisma.clinic.update({
      where: { id },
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

    return NextResponse.json({ success: true, clinic: serializeClinicRecord(updated) });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('PUT /api/admin/clinics/[id] error:', err);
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

  const parsed = clinicPatchSchema.safeParse(body);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const c = parsed.data;
  try {
    const updated = await prisma.clinic.update({
      where: { id },
      data: {
        ...(c.name !== undefined ? { name: sanitizePlainText(c.name) } : {}),
        ...(c.logo !== undefined ? { logo: sanitizePlainText(c.logo) } : {}),
        ...(c.websiteUrl !== undefined
          ? { websiteUrl: c.websiteUrl ? sanitizePlainText(c.websiteUrl) : null }
          : {}),
        ...(c.directionSlugs !== undefined
          ? { directionSlugs: stringifyStringArray(normalizeArrayInput(c.directionSlugs)) }
          : {}),
        ...(c.sortOrder !== undefined ? { sortOrder: c.sortOrder } : {}),
        ...(c.isActive !== undefined ? { isActive: c.isActive } : {}),
        ...(c.city_uz !== undefined ? { city_uz: sanitizePlainText(c.city_uz) } : {}),
        ...(c.city_ru !== undefined ? { city_ru: sanitizePlainText(c.city_ru) } : {}),
        ...(c.city_en !== undefined ? { city_en: sanitizePlainText(c.city_en) } : {}),
        ...(c.city_ko !== undefined ? { city_ko: sanitizePlainText(c.city_ko) } : {}),
        ...(c.desc_uz !== undefined ? { desc_uz: sanitizePlainText(c.desc_uz) } : {}),
        ...(c.desc_ru !== undefined ? { desc_ru: sanitizePlainText(c.desc_ru) } : {}),
        ...(c.desc_en !== undefined ? { desc_en: sanitizePlainText(c.desc_en) } : {}),
        ...(c.desc_ko !== undefined ? { desc_ko: sanitizePlainText(c.desc_ko) } : {}),
      },
    });

    return NextResponse.json({ success: true, clinic: serializeClinicRecord(updated) });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('PATCH /api/admin/clinics/[id] error:', err);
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
    await prisma.clinic.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('DELETE /api/admin/clinics/[id] error:', err);
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 });
  }
}
