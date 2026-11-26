import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdminMutation, requireAdminSession } from '@/lib/auth';
import { teamMemberPatchSchema, teamMemberSchema } from '@/lib/admin-validators';
import { sanitizePlainText } from '@/lib/sanitize';
import {
  handlePrismaError,
  parsePositiveIntId,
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

  const member = await prisma.teamMember.findUnique({ where: { id } });
  if (!member) {
    return NextResponse.json({ success: false, error: 'Topilmadi' }, { status: 404 });
  }

  return NextResponse.json({ success: true, member });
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

  const parsed = teamMemberSchema.safeParse(body);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const m = parsed.data;
  try {
    const updated = await prisma.teamMember.update({
      where: { id },
      data: {
        photo: sanitizePlainText(m.photo),
        sortOrder: m.sortOrder,
        isActive: m.isActive,
        name_uz: sanitizePlainText(m.name_uz),
        name_ru: sanitizePlainText(m.name_ru),
        name_en: sanitizePlainText(m.name_en),
        name_ko: sanitizePlainText(m.name_ko),
        position_uz: sanitizePlainText(m.position_uz),
        position_ru: sanitizePlainText(m.position_ru),
        position_en: sanitizePlainText(m.position_en),
        position_ko: sanitizePlainText(m.position_ko),
        bio_uz: sanitizePlainText(m.bio_uz),
        bio_ru: sanitizePlainText(m.bio_ru),
        bio_en: sanitizePlainText(m.bio_en),
        bio_ko: sanitizePlainText(m.bio_ko),
      },
    });

    return NextResponse.json({ success: true, member: updated });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('PUT /api/admin/team/[id] error:', err);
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

  const parsed = teamMemberPatchSchema.safeParse(body);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const m = parsed.data;
  try {
    const updated = await prisma.teamMember.update({
      where: { id },
      data: {
        ...(m.photo !== undefined ? { photo: sanitizePlainText(m.photo) } : {}),
        ...(m.sortOrder !== undefined ? { sortOrder: m.sortOrder } : {}),
        ...(m.isActive !== undefined ? { isActive: m.isActive } : {}),
        ...(m.name_uz !== undefined ? { name_uz: sanitizePlainText(m.name_uz) } : {}),
        ...(m.name_ru !== undefined ? { name_ru: sanitizePlainText(m.name_ru) } : {}),
        ...(m.name_en !== undefined ? { name_en: sanitizePlainText(m.name_en) } : {}),
        ...(m.name_ko !== undefined ? { name_ko: sanitizePlainText(m.name_ko) } : {}),
        ...(m.position_uz !== undefined ? { position_uz: sanitizePlainText(m.position_uz) } : {}),
        ...(m.position_ru !== undefined ? { position_ru: sanitizePlainText(m.position_ru) } : {}),
        ...(m.position_en !== undefined ? { position_en: sanitizePlainText(m.position_en) } : {}),
        ...(m.position_ko !== undefined ? { position_ko: sanitizePlainText(m.position_ko) } : {}),
        ...(m.bio_uz !== undefined ? { bio_uz: sanitizePlainText(m.bio_uz) } : {}),
        ...(m.bio_ru !== undefined ? { bio_ru: sanitizePlainText(m.bio_ru) } : {}),
        ...(m.bio_en !== undefined ? { bio_en: sanitizePlainText(m.bio_en) } : {}),
        ...(m.bio_ko !== undefined ? { bio_ko: sanitizePlainText(m.bio_ko) } : {}),
      },
    });

    return NextResponse.json({ success: true, member: updated });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('PATCH /api/admin/team/[id] error:', err);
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
    await prisma.teamMember.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('DELETE /api/admin/team/[id] error:', err);
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 });
  }
}
