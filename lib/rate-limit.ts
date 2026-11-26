export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export interface LeadRateLimitResult {
  allowed: boolean;
  reason?: 'ip' | 'global';
  resetAt: number;
}

const IP_LIMIT = 3;
const IP_WINDOW_MS = 5 * 60 * 1000;
const GLOBAL_LIMIT = 100;
const GLOBAL_WINDOW_MS = 60 * 60 * 1000;

declare global {
  var __kmbRateLimitStore: Map<string, number[]> | undefined;
}

function getStore(): Map<string, number[]> {
  if (!globalThis.__kmbRateLimitStore) {
    globalThis.__kmbRateLimitStore = new Map<string, number[]>();
  }
  return globalThis.__kmbRateLimitStore;
}

function pruneWindow(timestamps: number[], now: number, windowMs: number): number[] {
  const cutoff = now - windowMs;
  return timestamps.filter((ts) => ts > cutoff);
}

function peekRateLimit(key: string, limit: number, windowMs: number, now: number): RateLimitResult {
  const store = getStore();
  const active = pruneWindow(store.get(key) ?? [], now, windowMs);
  store.set(key, active);

  const allowed = active.length < limit;
  const remaining = Math.max(0, limit - active.length);
  const resetAt = active.length > 0 ? active[0] + windowMs : now + windowMs;

  return { allowed, remaining, resetAt };
}

function recordRateLimit(key: string, windowMs: number, now: number): void {
  const store = getStore();
  const active = pruneWindow(store.get(key) ?? [], now, windowMs);
  active.push(now);
  store.set(key, active);
}

export function checkRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const peek = peekRateLimit(key, limit, windowMs, now);
  if (!peek.allowed) {
    return peek;
  }
  recordRateLimit(key, windowMs, now);
  return {
    allowed: true,
    remaining: Math.max(0, peek.remaining - 1),
    resetAt: peek.resetAt,
  };
}

export function getClientIp(req: Request): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) {
    const first = xff.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  return '127.0.0.1';
}

export function checkLeadRateLimit(ip: string): LeadRateLimitResult {
  const now = Date.now();
  const ipKey = `lead:ip:${ip}`;
  const globalKey = 'lead:global';

  const ipStatus = peekRateLimit(ipKey, IP_LIMIT, IP_WINDOW_MS, now);
  if (!ipStatus.allowed) {
    return {
      allowed: false,
      reason: 'ip',
      resetAt: ipStatus.resetAt,
    };
  }

  const globalStatus = peekRateLimit(globalKey, GLOBAL_LIMIT, GLOBAL_WINDOW_MS, now);
  if (!globalStatus.allowed) {
    return {
      allowed: false,
      reason: 'global',
      resetAt: globalStatus.resetAt,
    };
  }

  recordRateLimit(ipKey, IP_WINDOW_MS, now);
  recordRateLimit(globalKey, GLOBAL_WINDOW_MS, now);

  return {
    allowed: true,
    resetAt: ipStatus.resetAt,
  };
}

export function resetRateLimiters(): void {
  getStore().clear();
}
