import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdminMutation } from '@/lib/auth';
import { handlePrismaError, parsePositiveIntId } from '@/lib/api-utils';

export const dynamic = 'force-dynamic';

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

  try {
    const lead = await prisma.lead.update({
      where: { id },
      data: { isRead: true },
    });

    return NextResponse.json({ success: true, lead });
  } catch (err) {
    const mapped = handlePrismaError(err);
    if (mapped) return mapped;
    console.error('PATCH /api/admin/leads/[id]/read error:', err);
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 });
  }
}
