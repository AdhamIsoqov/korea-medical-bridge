import { NextRequest, NextResponse } from 'next/server';
import { clearAdminSessionCookie, verifyCsrfOrigin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json(
      { success: false, error: 'CSRF validation failed' },
      { status: 403 }
    );
  }

  const res = NextResponse.json({ success: true }, { status: 200 });
  clearAdminSessionCookie(res, req);
  return res;
}
