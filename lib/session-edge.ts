import { SignJWT } from 'jose/jwt/sign';
import { jwtVerify } from 'jose/jwt/verify';

export const ADMIN_SESSION_COOKIE = 'kmb_admin_session';

export interface AdminSessionPayload {
  sub: string;
  email: string;
  name: string;
  iat?: number;
  exp?: number;
}

const DEV_FALLBACK_SECRET = 'kmb-dev-only-session-secret-change-in-prod-32chars';

export function getJwtSecret(): Uint8Array {
  const envSecret = process.env.AUTH_SECRET || process.env.JWT_SECRET;
  if (envSecret && envSecret.trim().length >= 16) {
    return new TextEncoder().encode(envSecret.trim());
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET or JWT_SECRET (min 16 chars) must be configured in production');
  }
  return new TextEncoder().encode(DEV_FALLBACK_SECRET);
}

export async function signSessionEdge(
  payload: { sub: string; email: string; name: string },
  maxAgeSec = 60 * 60 * 24 * 7
): Promise<string> {
  const secret = getJwtSecret();
  return new SignJWT({
    email: payload.email,
    name: payload.name,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${maxAgeSec}s`)
    .sign(secret);
}

export async function verifySessionEdge(
  token?: string | null
): Promise<AdminSessionPayload | null> {
  if (!token || typeof token !== 'string' || token.trim().length === 0) {
    return null;
  }

  try {
    const secret = getJwtSecret();
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ['HS256'],
    });

    if (
      typeof payload.sub !== 'string' ||
      typeof payload.email !== 'string' ||
      typeof payload.name !== 'string'
    ) {
      return null;
    }

    return {
      sub: payload.sub,
      email: payload.email,
      name: payload.name,
      iat: payload.iat,
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}
