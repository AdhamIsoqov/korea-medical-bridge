import { z } from 'zod';

export const FaqItemSchema = z.object({
  question_uz: z.string().default(''),
  answer_uz: z.string().default(''),
  question_ru: z.string().default(''),
  answer_ru: z.string().default(''),
  question_en: z.string().default(''),
  answer_en: z.string().default(''),
  question_ko: z.string().default(''),
  answer_ko: z.string().default(''),
});

export type FaqItem = z.infer<typeof FaqItemSchema>;

export const StringArraySchema = z.array(z.string());

export const CertificateItemSchema = z.object({
  url: z.string().min(1),
  title_uz: z.string().default(''),
  title_ru: z.string().default(''),
  title_en: z.string().default(''),
  title_ko: z.string().default(''),
});

export type CertificateItem = z.infer<typeof CertificateItemSchema>;

export const StatItemSchema = z.object({
  value: z.string().min(1),
  label_uz: z.string().default(''),
  label_ru: z.string().default(''),
  label_en: z.string().default(''),
  label_ko: z.string().default(''),
});

export type StatItem = z.infer<typeof StatItemSchema>;

export function parseStringArray(raw: string | null | undefined): string[] {
  if (!raw || typeof raw !== 'string') return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      const result = StringArraySchema.safeParse(parsed);
      if (result.success) {
        return result.data.map((item) => item.trim()).filter(Boolean);
      }
      return [];
    } catch {
      return [];
    }
  }

  return trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function stringifyStringArray(items: string[]): string {
  const cleaned = items.map((item) => item.trim()).filter(Boolean);
  return JSON.stringify(cleaned);
}

export function parseFaqs(raw: string | null | undefined): FaqItem[] {
  if (!raw || typeof raw !== 'string') return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];

  try {
    const parsed = JSON.parse(trimmed);
    const result = z.array(FaqItemSchema).safeParse(parsed);
    if (!result.success) return [];
    return result.data.filter((item) =>
      [
        item.question_uz,
        item.answer_uz,
        item.question_ru,
        item.answer_ru,
        item.question_en,
        item.answer_en,
        item.question_ko,
        item.answer_ko,
      ].some((val) => val.trim().length > 0)
    );
  } catch {
    return [];
  }
}

export function stringifyFaqs(faqs: FaqItem[]): string {
  const result = z.array(FaqItemSchema).safeParse(faqs);
  return JSON.stringify(result.success ? result.data : []);
}

export function parseCertificates(raw: string | null | undefined): CertificateItem[] {
  if (!raw || typeof raw !== 'string') return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];

  try {
    const parsed = JSON.parse(trimmed);
    const result = z.array(CertificateItemSchema).safeParse(parsed);
    return result.success ? result.data : [];
  } catch {
    return [];
  }
}

export function stringifyCertificates(items: CertificateItem[]): string {
  const result = z.array(CertificateItemSchema).safeParse(items);
  return JSON.stringify(result.success ? result.data : []);
}

export function parseStats(raw: string | null | undefined): StatItem[] {
  if (!raw || typeof raw !== 'string') return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];

  try {
    const parsed = JSON.parse(trimmed);
    const result = z.array(StatItemSchema).safeParse(parsed);
    return result.success ? result.data : [];
  } catch {
    return [];
  }
}

export function stringifyStats(items: StatItem[]): string {
  const result = z.array(StatItemSchema).safeParse(items);
  return JSON.stringify(result.success ? result.data : []);
}

export function parseBooleanSetting(
  raw: string | boolean | null | undefined,
  fallback = true
): boolean {
  if (typeof raw === 'boolean') return raw;
  if (typeof raw !== 'string') return fallback;
  const norm = raw.trim().toLowerCase();
  if (norm === 'true' || norm === '1' || norm === 'yes') return true;
  if (norm === 'false' || norm === '0' || norm === 'no') return false;
  return fallback;
}
