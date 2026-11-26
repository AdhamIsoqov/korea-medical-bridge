import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import {
  getYouTubeNoCookieUrl,
  sanitizeHtmlContent,
  sanitizePlainText,
} from './sanitize';
import {
  parseFaqs,
  parseStringArray,
  stringifyFaqs,
  stringifyStringArray,
} from './serializers';

export function formatZodErrors(err: ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.length > 0 ? issue.path.join('.') : '_root';
    if (!errors[key]) {
      errors[key] = issue.message;
    }
  }
  return errors;
}

export function zodErrorResponse(err: ZodError) {
  return NextResponse.json(
    {
      success: false,
      error: 'Validatsiya xatosi',
      errors: formatZodErrors(err),
    },
    { status: 422 }
  );
}

export function parsePositiveIntId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const num = Number(raw);
  if (!Number.isSafeInteger(num) || num <= 0) return null;
  return num;
}

export function handlePrismaError(err: unknown): NextResponse | null {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const code = (err as { code?: unknown }).code;
    if (code === 'P2002') {
      return NextResponse.json(
        { success: false, error: 'Bunday slug yoki yozuv allaqachon mavjud' },
        { status: 409 }
      );
    }
    if (code === 'P2025') {
      return NextResponse.json(
        { success: false, error: 'Yozuv topilmadi' },
        { status: 404 }
      );
    }
  }
  return null;
}

export function normalizeArrayInput(value: string[] | string | undefined): string[] {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.map((item) => sanitizePlainText(item)).filter(Boolean);
  }
  return parseStringArray(value)
    .map((item) => sanitizePlainText(item))
    .filter(Boolean);
}

export function normalizeYouTubeField(
  raw: string | null | undefined
): { valid: true; value: string | null } | { valid: false } {
  if (raw === null || raw === undefined) return { valid: true, value: null };
  const trimmed = raw.trim();
  if (!trimmed) return { valid: true, value: null };
  const nocookie = getYouTubeNoCookieUrl(trimmed);
  if (!nocookie) return { valid: false };
  return { valid: true, value: nocookie };
}

export function extractSafeGoogleMapsEmbed(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  if (trimmed.toLowerCase().includes('<iframe')) {
    const srcMatch = trimmed.match(/src\s*=\s*["']([^"']+)["']/i);
    if (!srcMatch) return '';
    try {
      const parsed = new URL(srcMatch[1].trim());
      if (parsed.protocol === 'https:') {
        return parsed.toString();
      }
      return '';
    } catch {
      return '';
    }
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function serializeDirectionRecord(record: {
  id: number;
  slug: string;
  coverImage: string;
  sortOrder: number;
  isActive: boolean;
  name_uz: string;
  name_ru: string;
  name_en: string;
  name_ko: string;
  shortDesc_uz: string;
  shortDesc_ru: string;
  shortDesc_en: string;
  shortDesc_ko: string;
  body_uz: string;
  body_ru: string;
  body_en: string;
  body_ko: string;
  docsList_uz: string;
  docsList_ru: string;
  docsList_en: string;
  docsList_ko: string;
  metaTitle_uz: string;
  metaTitle_ru: string;
  metaTitle_en: string;
  metaTitle_ko: string;
  metaDesc_uz: string;
  metaDesc_ru: string;
  metaDesc_en: string;
  metaDesc_ko: string;
  faqs: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    ...record,
    docsList_uz: parseStringArray(record.docsList_uz),
    docsList_ru: parseStringArray(record.docsList_ru),
    docsList_en: parseStringArray(record.docsList_en),
    docsList_ko: parseStringArray(record.docsList_ko),
    faqs: parseFaqs(record.faqs),
  };
}

export function serializeTariffRecord(record: {
  id: number;
  sortOrder: number;
  isPopular: boolean;
  isActive: boolean;
  name_uz: string;
  name_ru: string;
  name_en: string;
  name_ko: string;
  desc_uz: string;
  desc_ru: string;
  desc_en: string;
  desc_ko: string;
  included_uz: string;
  included_ru: string;
  included_en: string;
  included_ko: string;
  excluded_uz: string;
  excluded_ru: string;
  excluded_en: string;
  excluded_ko: string;
  duration_uz: string;
  duration_ru: string;
  duration_en: string;
  duration_ko: string;
  priceNote_uz: string;
  priceNote_ru: string;
  priceNote_en: string;
  priceNote_ko: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    ...record,
    included_uz: parseStringArray(record.included_uz),
    included_ru: parseStringArray(record.included_ru),
    included_en: parseStringArray(record.included_en),
    included_ko: parseStringArray(record.included_ko),
    excluded_uz: parseStringArray(record.excluded_uz),
    excluded_ru: parseStringArray(record.excluded_ru),
    excluded_en: parseStringArray(record.excluded_en),
    excluded_ko: parseStringArray(record.excluded_ko),
  };
}

export function serializeReviewRecord(record: {
  id: number;
  patientName: string;
  isAnonymous: boolean;
  country: string;
  rating: number;
  directionSlug: string;
  resultImages: string;
  videoUrl: string | null;
  reviewDate: Date;
  isPublished: boolean;
  sortOrder: number;
  reviewText_uz: string;
  reviewText_ru: string;
  reviewText_en: string;
  reviewText_ko: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    ...record,
    resultImages: parseStringArray(record.resultImages),
  };
}

export function serializeClinicRecord(record: {
  id: number;
  name: string;
  logo: string;
  websiteUrl: string | null;
  directionSlugs: string;
  sortOrder: number;
  isActive: boolean;
  city_uz: string;
  city_ru: string;
  city_en: string;
  city_ko: string;
  desc_uz: string;
  desc_ru: string;
  desc_en: string;
  desc_ko: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    ...record,
    directionSlugs: parseStringArray(record.directionSlugs),
  };
}

export function sanitizeLocalizedHtmlFields(data: {
  body_uz?: string;
  body_ru?: string;
  body_en?: string;
  body_ko?: string;
}) {
  return {
    ...(data.body_uz !== undefined ? { body_uz: sanitizeHtmlContent(data.body_uz) } : {}),
    ...(data.body_ru !== undefined ? { body_ru: sanitizeHtmlContent(data.body_ru) } : {}),
    ...(data.body_en !== undefined ? { body_en: sanitizeHtmlContent(data.body_en) } : {}),
    ...(data.body_ko !== undefined ? { body_ko: sanitizeHtmlContent(data.body_ko) } : {}),
  };
}

export function serializeDocsListFields(data: {
  docsList_uz?: string[] | string;
  docsList_ru?: string[] | string;
  docsList_en?: string[] | string;
  docsList_ko?: string[] | string;
}) {
  return {
    ...(data.docsList_uz !== undefined
      ? { docsList_uz: stringifyStringArray(normalizeArrayInput(data.docsList_uz)) }
      : {}),
    ...(data.docsList_ru !== undefined
      ? { docsList_ru: stringifyStringArray(normalizeArrayInput(data.docsList_ru)) }
      : {}),
    ...(data.docsList_en !== undefined
      ? { docsList_en: stringifyStringArray(normalizeArrayInput(data.docsList_en)) }
      : {}),
    ...(data.docsList_ko !== undefined
      ? { docsList_ko: stringifyStringArray(normalizeArrayInput(data.docsList_ko)) }
      : {}),
  };
}

export function serializeFaqsField(
  faqs?: Array<{
    question_uz: string;
    answer_uz: string;
    question_ru: string;
    answer_ru: string;
    question_en: string;
    answer_en: string;
    question_ko: string;
    answer_ko: string;
  }>
) {
  if (faqs === undefined) return {};
  const sanitized = faqs.map((item) => ({
    question_uz: sanitizePlainText(item.question_uz),
    answer_uz: sanitizePlainText(item.answer_uz),
    question_ru: sanitizePlainText(item.question_ru),
    answer_ru: sanitizePlainText(item.answer_ru),
    question_en: sanitizePlainText(item.question_en),
    answer_en: sanitizePlainText(item.answer_en),
    question_ko: sanitizePlainText(item.question_ko),
    answer_ko: sanitizePlainText(item.answer_ko),
  }));
  return { faqs: stringifyFaqs(sanitized) };
}
