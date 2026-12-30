import { parseStringArray } from './serializers';

// Display order in every language list: English, Korean, Russian, Uzbek.
export const LOCALES = ['en', 'ko', 'ru', 'uz'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export const CANONICAL_DIRECTION_SLUGS = [
  'check-up',
  'oncology',
  'orthopedics',
  'plastic-surgery',
  'general-treatment',
  'travel-escort',
] as const;

export type CanonicalDirectionSlug = (typeof CANONICAL_DIRECTION_SLUGS)[number];

export function isValidLocale(val: string | undefined | null): val is Locale {
  return Boolean(val && (LOCALES as readonly string[]).includes(val));
}

export function getLocalizedField<T extends Record<string, unknown>>(
  record: T | null | undefined,
  baseField: string,
  lang: Locale
): string {
  if (!record) return '';
  const fallbackOrder: Locale[] = [lang, 'uz', 'ru', 'en', 'ko'];
  const seen = new Set<Locale>();

  for (const l of fallbackOrder) {
    if (seen.has(l)) continue;
    seen.add(l);
    const val = record[`${baseField}_${l}`];
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim();
    }
  }
  return '';
}

export function getLocalizedStringArray<T extends Record<string, unknown>>(
  record: T | null | undefined,
  baseField: string,
  lang: Locale
): string[] {
  if (!record) return [];
  const fallbackOrder: Locale[] = [lang, 'uz', 'ru', 'en', 'ko'];
  const seen = new Set<Locale>();

  for (const l of fallbackOrder) {
    if (seen.has(l)) continue;
    seen.add(l);
    const raw = record[`${baseField}_${l}`];
    if (typeof raw === 'string') {
      const parsed = parseStringArray(raw);
      if (parsed.length > 0) {
        return parsed;
      }
    }
  }
  return [];
}

const UZ_MONTHS = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avgust',
  'sentabr',
  'oktabr',
  'noyabr',
  'dekabr',
] as const;

const RU_MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
] as const;

const RU_MONTHS_NOMINATIVE = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
] as const;

const EN_MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export function formatLocalizedDate(
  date: Date | string,
  lang: Locale,
  opts?: { monthOnly?: boolean }
): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) {
    return '';
  }

  const year = d.getUTCFullYear();
  const monthIdx = d.getUTCMonth();
  const day = d.getUTCDate();

  if (opts?.monthOnly) {
    switch (lang) {
      case 'uz': {
        const m = UZ_MONTHS[monthIdx];
        return `${m.charAt(0).toUpperCase()}${m.slice(1)} ${year}`;
      }
      case 'ru':
        return `${RU_MONTHS_NOMINATIVE[monthIdx]} ${year}`;
      case 'en':
        return `${EN_MONTHS_SHORT[monthIdx]} ${year}`;
      case 'ko':
        return `${year}년 ${monthIdx + 1}월`;
    }
  }

  switch (lang) {
    case 'uz':
      return `${day} ${UZ_MONTHS[monthIdx]}, ${year}`;
    case 'ru':
      return `${day} ${RU_MONTHS_GENITIVE[monthIdx]} ${year}`;
    case 'en':
      return `${EN_MONTHS_SHORT[monthIdx]} ${day}, ${year}`;
    case 'ko':
      return `${year}년 ${monthIdx + 1}월 ${day}일`;
  }
}
