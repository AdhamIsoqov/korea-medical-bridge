export const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');

export const LOCALES = ['uz', 'ru', 'en', 'ko'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'uz';

export const CANONICAL_DIRECTION_SLUGS = [
  'check-up',
  'oncology',
  'orthopedics',
  'plastic-surgery',
  'general-treatment',
  'travel-escort',
] as const;
export type CanonicalDirectionSlug = (typeof CANONICAL_DIRECTION_SLUGS)[number];

export const STATIC_LOCALE_PATHS = [
  '',
  '/directions',
  '/tariffs',
  '/library',
  '/reviews',
  '/about',
  '/partners',
  '/contact',
  '/privacy',
] as const;

export const ADMIN_EMAIL =
  process.env.E2E_ADMIN_EMAIL ||
  process.env.ADMIN_DEFAULT_EMAIL ||
  process.env.ADMIN_EMAIL ||
  'admin@kmb-korea.com';

export const ADMIN_PASSWORD =
  process.env.E2E_ADMIN_PASSWORD ||
  process.env.ADMIN_DEFAULT_PASSWORD ||
  process.env.ADMIN_PASSWORD ||
  'AdminKmb2026!';

export const ADMIN_PAGES = [
  '/admin',
  '/admin/leads',
  '/admin/directions',
  '/admin/tariffs',
  '/admin/library',
  '/admin/reviews',
  '/admin/clinics',
  '/admin/team',
  '/admin/settings',
] as const;

export const ADMIN_API_GET_ENDPOINTS = [
  '/api/admin/dashboard',
  '/api/admin/leads',
  '/api/admin/directions',
  '/api/admin/tariffs',
  '/api/admin/library',
  '/api/admin/reviews',
  '/api/admin/clinics',
  '/api/admin/team',
  '/api/admin/settings',
] as const;

let ipCounter = 1;
const RUN_OCTET = (Math.floor(Date.now() / 1000) % 200) + 20;

/**
 * Generates a unique synthetic IPv4 address for X-Forwarded-For isolation
 * so serial rate-limit tests do not exhaust earlier functional tests.
 */
export function nextTestIp(subnet = 10): string {
  const c = ipCounter++;
  const third = Math.floor(c / 250) % 250;
  const fourth = (c % 250) + 2;
  return `${subnet}.${RUN_OCTET}.${third}.${fourth}`;
}

export function uniqueId(prefix = 'e2e'): string {
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}-${Date.now()}-${rand}`;
}

export function uniquePhone(): string {
  const suffix = String(Math.floor(1000000 + Math.random() * 8999999));
  return `+99890${suffix}`;
}

export function publicRouteList(lang: Locale): string[] {
  return [
    `/${lang}`,
    `/${lang}/directions`,
    `/${lang}/directions/check-up`,
    `/${lang}/directions/oncology`,
    `/${lang}/tariffs`,
    `/${lang}/library`,
    `/${lang}/reviews`,
    `/${lang}/about`,
    `/${lang}/partners`,
    `/${lang}/contact`,
    `/${lang}/privacy`,
  ];
}
