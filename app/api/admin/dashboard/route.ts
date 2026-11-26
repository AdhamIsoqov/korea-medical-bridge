import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

function getKstBoundaries(now: Date): { todayStart: Date; monthStart: Date } {
  const kstOffsetMs = 9 * 60 * 60 * 1000;
  const kstDate = new Date(now.getTime() + kstOffsetMs);
  const year = kstDate.getUTCFullYear();
  const month = kstDate.getUTCMonth();
  const day = kstDate.getUTCDate();

  const todayStart = new Date(Date.UTC(year, month, day, 0, 0, 0) - kstOffsetMs);
  const monthStart = new Date(Date.UTC(year, month, 1, 0, 0, 0) - kstOffsetMs);

  return { todayStart, monthStart };
}

export async function GET(req: NextRequest) {
  const session = await requireAdminSession(req);
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { todayStart, monthStart } = getKstBoundaries(new Date());

  const [
    todayLeads,
    monthLeads,
    unreadLeads,
    totalLeads,
    directions,
    tariffs,
    articles,
    reviews,
    clinics,
    teamMembers,
    recentLeads,
  ] = await Promise.all([
    prisma.lead.count({ where: { createdAt: { gte: todayStart } } }),
    prisma.lead.count({ where: { createdAt: { gte: monthStart } } }),
    prisma.lead.count({ where: { isRead: false } }),
    prisma.lead.count(),
    prisma.direction.count(),
    prisma.tariff.count(),
    prisma.article.count(),
    prisma.review.count(),
    prisma.clinic.count(),
    prisma.teamMember.count(),
    prisma.lead.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ]);

  return NextResponse.json({
    success: true,
    todayLeads,
    monthLeads,
    leadsToday: todayLeads,
    leadsThisMonth: monthLeads,
    unreadLeads,
    totalLeads,
    counts: {
      directions,
      tariffs,
      articles,
      reviews,
      clinics,
      teamMembers,
      team: teamMembers,
    },
    recentLeads,
  });
}
