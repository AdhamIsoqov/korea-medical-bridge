import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_SESSION_COOKIE,
  AdminSessionPayload,
  signSessionEdge,
  verifySessionEdge,
} from './session-edge';

export { ADMIN_SESSION_COOKIE, signSessionEdge, verifySessionEdge };
export type { AdminSessionPayload };

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 7;

interface AttemptRecord {
  count: number;
  lockedUntil: number;
}

declare global {
  var __kmbLoginAttempts: Map<string, AttemptRecord> | undefined;
}

function getAttemptStore(): Map<string, AttemptRecord> {
  if (!globalThis.__kmbLoginAttempts) {
    globalThis.__kmbLoginAttempts = new Map<string, AttemptRecord>();
  }
  return globalThis.__kmbLoginAttempts;
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

function getLockStatusForKey(key: string, now: number): { locked: boolean; retryAfterSec: number } {
  const store = getAttemptStore();
  const entry = store.get(key);
  if (!entry) return { locked: false, retryAfterSec: 0 };

  if (entry.lockedUntil > now) {
    return {
      locked: true,
      retryAfterSec: Math.max(1, Math.ceil((entry.lockedUntil - now) / 1000)),
    };
  }

  if (entry.lockedUntil > 0 && entry.lockedUntil <= now) {
    store.delete(key);
  }
  return { locked: false, retryAfterSec: 0 };
}

function incrementKeyFailure(key: string, now: number): { locked: boolean; retryAfterSec: number; count: number } {
  const store = getAttemptStore();
  const current = store.get(key);
  if (current && current.lockedUntil > now) {
    return {
      locked: true,
      retryAfterSec: Math.max(1, Math.ceil((current.lockedUntil - now) / 1000)),
      count: current.count,
    };
  }

  const nextCount = (current && current.lockedUntil === 0 ? current.count : 0) + 1;
  const isNowLocked = nextCount >= MAX_FAILED_ATTEMPTS;
  const lockedUntil = isNowLocked ? now + LOCKOUT_WINDOW_MS : 0;

  store.set(key, { count: nextCount, lockedUntil });

  return {
    locked: isNowLocked,
    retryAfterSec: isNowLocked ? Math.ceil(LOCKOUT_WINDOW_MS / 1000) : 0,
    count: nextCount,
  };
}

export function checkLoginLockout(
  email: string,
  ip: string
): { locked: boolean; retryAfterSec: number } {
  const now = Date.now();
  const normalizedIp = ip.trim() || '127.0.0.1';
  const normalizedEmail = email.trim().toLowerCase();

  const ipEmailCheck = getLockStatusForKey(`${normalizedIp}:${normalizedEmail}`, now);
  if (ipEmailCheck.locked) return ipEmailCheck;

  const ipCheck = getLockStatusForKey(`ip:${normalizedIp}`, now);
  if (ipCheck.locked) return ipCheck;

  return { locked: false, retryAfterSec: 0 };
}

export function recordFailedLogin(
  email: string,
  ip: string
): { locked: boolean; retryAfterSec: number; remainingAttempts: number } {
  const now = Date.now();
  const normalizedIp = ip.trim() || '127.0.0.1';
  const normalizedEmail = email.trim().toLowerCase();

  const ipEmailRes = incrementKeyFailure(`${normalizedIp}:${normalizedEmail}`, now);
  const ipRes = incrementKeyFailure(`ip:${normalizedIp}`, now);

  const locked = ipEmailRes.locked || ipRes.locked;
  const retryAfterSec = Math.max(ipEmailRes.retryAfterSec, ipRes.retryAfterSec);
  const maxCount = Math.max(ipEmailRes.count, ipRes.count);

  return {
    locked,
    retryAfterSec,
    remainingAttempts: Math.max(0, MAX_FAILED_ATTEMPTS - maxCount),
  };
}

export function clearFailedLogins(email: string, ip: string): void {
  const store = getAttemptStore();
  const normalizedIp = ip.trim() || '127.0.0.1';
  const normalizedEmail = email.trim().toLowerCase();
  store.delete(`${normalizedIp}:${normalizedEmail}`);
  store.delete(`ip:${normalizedIp}`);
}

export function resetLoginAttempts(): void {
  getAttemptStore().clear();
}

export function isHttpsRequest(req?: Request): boolean {
  if (!req) return false;
  const forwardedProto = req.headers.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
  if (forwardedProto === 'https') return true;
  if (forwardedProto === 'http') return false;
  try {
    return new URL(req.url).protocol === 'https:';
  } catch {
    return false;
  }
}

export function resolveCookieSecure(req?: Request): boolean {
  return (
    process.env.COOKIE_SECURE === 'true' ||
    (process.env.COOKIE_SECURE !== 'false' && isHttpsRequest(req))
  );
}

export function setAdminSessionCookie(res: NextResponse, token: string, req?: Request): void {
  res.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SEC,
    secure: resolveCookieSecure(req),
  });
}

export function clearAdminSessionCookie(res: NextResponse, req?: Request): void {
  res.cookies.set(ADMIN_SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
    secure: resolveCookieSecure(req),
  });
}

function parseCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

export async function requireAdminSession(
  req?: NextRequest | Request
): Promise<AdminSessionPayload | null> {
  let token: string | null | undefined;

  if (req && 'cookies' in req && typeof req.cookies?.get === 'function') {
    token = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  }

  if (!token && req) {
    token = parseCookieValue(req.headers.get('cookie'), ADMIN_SESSION_COOKIE);
  }

  if (!token && !req) {
    const cookieStore = await cookies();
    token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  }

  return verifySessionEdge(token);
}

export function verifyCsrfOrigin(req: Request): boolean {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }

  const secFetchSite = req.headers.get('sec-fetch-site')?.trim().toLowerCase();
  if (secFetchSite === 'cross-site') {
    return false;
  }

  const origin = req.headers.get('origin');
  const referer = req.headers.get('referer');
  const sourceHeader = origin || referer;

  if (!sourceHeader) {
    return true;
  }

  let sourceHost = '';
  try {
    sourceHost = new URL(sourceHeader).host.toLowerCase();
  } catch {
    return false;
  }

  const allowedHosts = new Set<string>();
  const forwardedHost = req.headers.get('x-forwarded-host')?.split(',')[0]?.trim().toLowerCase();
  if (forwardedHost) allowedHosts.add(forwardedHost);

  const hostHeader = req.headers.get('host')?.trim().toLowerCase();
  if (hostHeader) allowedHosts.add(hostHeader);

  try {
    allowedHosts.add(new URL(req.url).host.toLowerCase());
  } catch {
    // ignore invalid req.url
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (siteUrl) {
    try {
      allowedHosts.add(new URL(siteUrl).host.toLowerCase());
    } catch {
      // ignore invalid site url
    }
  }

  return allowedHosts.has(sourceHost);
}

export async function guardAdminMutation(
  req: NextRequest
): Promise<{ session: AdminSessionPayload } | { error: NextResponse }> {
  const session = await requireAdminSession(req);
  if (!session) {
    return {
      error: NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 }),
    };
  }

  if (!verifyCsrfOrigin(req)) {
    return {
      error: NextResponse.json({ success: false, error: 'CSRF validation failed' }, { status: 403 }),
    };
  }

  return { session };
}
