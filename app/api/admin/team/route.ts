import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdminMutation, requireAdminSession } from '@/lib/auth';
import { teamMemberSchema } from '@/lib/admin-validators';
import { sanitizePlainText } from '@/lib/sanitize';
import { handlePrismaError, zodErrorResponse } from '@/lib/api-utils';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await requireAdminSession(req);
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const members = await prisma.teamMember.findMany({
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
  });

  return NextResponse.json({ success: true, team: members, members });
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

  const parsed = teamMemberSchema.safeParse(body);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const m = parsed.data;
  try {
    const created = await prisma.teamMember.create({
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

    return NextResponse.json(
      { success: true, id: created.id, member: created, teamMember: created },
      { status: 201 }
    );
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('POST /api/admin/team error:', err);
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 });
  }
}
