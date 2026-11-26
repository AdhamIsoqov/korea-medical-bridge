import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { adminLoginSchema } from '@/lib/validators';
import {
  checkLoginLockout,
  clearFailedLogins,
  recordFailedLogin,
  setAdminSessionCookie,
  signSessionEdge,
  verifyCsrfOrigin,
  verifyPassword,
} from '@/lib/auth';
import { getClientIp } from '@/lib/rate-limit';
import { zodErrorResponse } from '@/lib/api-utils';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json(
      { success: false, error: 'CSRF validation failed' },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, error: 'Noto‘g‘ri JSON so‘rov' },
      { status: 400 }
    );
  }

  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const email = parsed.data.email.trim().toLowerCase();
  const password = parsed.data.password;
  const ip = getClientIp(req);

  const lockout = checkLoginLockout(email, ip);
  if (lockout.locked) {
    return NextResponse.json(
      {
        success: false,
        error:
          "Juda ko'p noto'g'ri urinish. Hisob 15 daqiqaga bloklandi. Birozdan so'ng qayta urinib ko'ring.",
        retryAfterSec: lockout.retryAfterSec,
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(lockout.retryAfterSec),
        },
      }
    );
  }

  const user = await prisma.adminUser.findUnique({
    where: { email },
  });

  const isValid = user ? await verifyPassword(password, user.passwordHash) : false;

  if (!user || !isValid) {
    const failed = recordFailedLogin(email, ip);
    if (failed.locked) {
      return NextResponse.json(
        {
          success: false,
          error:
            "5 marta noto'g'ri parol kiritildi. Kirish 15 daqiqaga bloklandi.",
          retryAfterSec: failed.retryAfterSec,
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(failed.retryAfterSec),
          },
        }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: "Email yoki parol noto'g'ri",
        remainingAttempts: failed.remainingAttempts,
      },
      { status: 401 }
    );
  }

  clearFailedLogins(email, ip);

  const token = await signSessionEdge({
    sub: String(user.id),
    email: user.email,
    name: user.name,
  });

  const res = NextResponse.json(
    {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    },
    { status: 200 }
  );

  setAdminSessionCookie(res, token, req);
  return res;
}
