import { NextRequest, NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdminSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await requireAdminSession(req);
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q')?.trim() || '';
  const direction = searchParams.get('direction')?.trim() || '';
  const language = searchParams.get('language')?.trim() || '';
  const type = searchParams.get('type')?.trim() || '';
  const isReadParam = searchParams.get('isRead')?.trim() || '';
  const from = searchParams.get('from')?.trim() || '';
  const to = searchParams.get('to')?.trim() || '';
  const page = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(searchParams.get('limit') || '25', 10) || 25));

  const where: Prisma.LeadWhereInput = {};

  if (q) {
    where.OR = [
      { name: { contains: q } },
      { phone: { contains: q } },
      { companyName: { contains: q } },
    ];
  }

  if (direction) {
    where.direction = direction;
  }

  if (language) {
    where.language = language;
  }

  if (type === 'patient' || type === 'b2b') {
    where.type = type;
  }

  if (isReadParam === 'true') {
    where.isRead = true;
  } else if (isReadParam === 'false') {
    where.isRead = false;
  }

  if (from || to) {
    const createdAtFilter: Prisma.DateTimeFilter = {};
    if (from) {
      const fromDate = new Date(from);
      if (!Number.isNaN(fromDate.getTime())) {
        createdAtFilter.gte = fromDate;
      }
    }
    if (to) {
      const toDate = new Date(to);
      if (!Number.isNaN(toDate.getTime())) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(to)) {
          toDate.setUTCHours(23, 59, 59, 999);
        }
        createdAtFilter.lte = toDate;
      }
    }
    if (createdAtFilter.gte || createdAtFilter.lte) {
      where.createdAt = createdAtFilter;
    }
  }

  const [leads, total, unreadCount] = await Promise.all([
    prisma.lead.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.lead.count({ where }),
    prisma.lead.count({ where: { isRead: false } }),
  ]);

  return NextResponse.json({
    success: true,
    leads,
    total,
    unreadCount,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
}
