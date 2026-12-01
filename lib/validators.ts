import { z } from 'zod';
import { CANONICAL_DIRECTION_SLUGS, LOCALES } from './i18n-helpers';
import {
  CertificateItemSchema,
  FaqItemSchema,
  parseFaqs,
  parseStringArray,
  StatItemSchema,
} from './serializers';

const isSafeUrlOrPath = (val: string | null | undefined): boolean => {
  if (!val || !val.trim()) return true;
  const trimmed = val.trim().toLowerCase();
  if (
    trimmed.startsWith('javascript:') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('vbscript:')
  ) {
    return false;
  }
  return true;
};

export function normalizePhone(raw: string): string {
  const stripped = raw.trim().replace(/[\s\-().]/g, '');
  if (!stripped) return '';
  if (stripped.startsWith('+')) {
    return stripped;
  }
  if (/^\d+$/.test(stripped)) {
    return `+${stripped}`;
  }
  return stripped;
}

export const PHONE_REGEX = /^\+\d{10,15}$/;

export const MESSENGERS = ['telegram', 'whatsapp', 'kakaotalk', 'call'] as const;
export const LEAD_DIRECTIONS = [...CANONICAL_DIRECTION_SLUGS, 'other', 'b2b'] as const;
export const ARTICLE_CATEGORIES = ['article', 'advice', 'video', 'travel-guide'] as const;

export const leadSubmitSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    phone: z
      .string()
      .transform(normalizePhone)
      .refine((v) => PHONE_REGEX.test(v), {
        message: 'Invalid international phone format',
      }),
    country: z.string().trim().max(60).optional().or(z.literal('')),
    messenger: z.enum(MESSENGERS).optional().or(z.literal('')),
    direction: z.enum(LEAD_DIRECTIONS).optional().or(z.literal('')),
    tariffName: z.string().trim().max(120).optional().or(z.literal('')),
    message: z.string().trim().max(1000).optional().or(z.literal('')),
    sourcePage: z.string().trim().max(200).optional().or(z.literal('')),
    language: z.enum(LOCALES).default('uz'),
    type: z.enum(['patient', 'b2b']).default('patient'),
    companyName: z.string().trim().max(150).optional().or(z.literal('')),
    email: z.string().trim().email().max(150).optional().or(z.literal('')),
    activityType: z.string().trim().max(100).optional().or(z.literal('')),
    privacyAccepted: z.literal(true),
    honeypot: z.string().max(0).optional().default(''),
    turnstile_token: z.string().max(2048).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === 'b2b') {
      if (!data.companyName || data.companyName.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['companyName'],
          message: 'Company name is required for B2B leads',
        });
      }
      if (!data.email || data.email.trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['email'],
          message: 'Email is required for B2B leads',
        });
      }
      if (!data.activityType || data.activityType.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['activityType'],
          message: 'Activity type is required for B2B leads',
        });
      }
    }
  });

export type LeadSubmitInput = z.infer<typeof leadSubmitSchema>;

export const adminLoginSchema = z.object({
  email: z.string().trim().email().max(150),
  password: z.string().min(1).max(200),
});

export const directionSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/),
  coverImage: z.string().trim().max(500).refine(isSafeUrlOrPath, 'Unsafe URL').default(''),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
  name_uz: z.string().trim().min(1).max(150),
  name_ru: z.string().trim().max(150).default(''),
  name_en: z.string().trim().max(150).default(''),
  name_ko: z.string().trim().max(150).default(''),
  shortDesc_uz: z.string().trim().max(500).default(''),
  shortDesc_ru: z.string().trim().max(500).default(''),
  shortDesc_en: z.string().trim().max(500).default(''),
  shortDesc_ko: z.string().trim().max(500).default(''),
  body_uz: z.string().default(''),
  body_ru: z.string().default(''),
  body_en: z.string().default(''),
  body_ko: z.string().default(''),
  docsList_uz: z.union([z.array(z.string()), z.string()]).default([]),
  docsList_ru: z.union([z.array(z.string()), z.string()]).default([]),
  docsList_en: z.union([z.array(z.string()), z.string()]).default([]),
  docsList_ko: z.union([z.array(z.string()), z.string()]).default([]),
  metaTitle_uz: z.string().trim().max(180).default(''),
  metaTitle_ru: z.string().trim().max(180).default(''),
  metaTitle_en: z.string().trim().max(180).default(''),
  metaTitle_ko: z.string().trim().max(180).default(''),
  metaDesc_uz: z.string().trim().max(320).default(''),
  metaDesc_ru: z.string().trim().max(320).default(''),
  metaDesc_en: z.string().trim().max(320).default(''),
  metaDesc_ko: z.string().trim().max(320).default(''),
  faqs: z.preprocess(
    (val) => (typeof val === 'string' ? parseFaqs(val) : val),
    z.array(FaqItemSchema).default([])
  ),
});

export const tariffSchema = z.object({
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isPopular: z.boolean().default(false),
  isActive: z.boolean().default(true),
  name_uz: z.string().trim().min(1).max(150),
  name_ru: z.string().trim().max(150).default(''),
  name_en: z.string().trim().max(150).default(''),
  name_ko: z.string().trim().max(150).default(''),
  desc_uz: z.string().trim().max(1000).default(''),
  desc_ru: z.string().trim().max(1000).default(''),
  desc_en: z.string().trim().max(1000).default(''),
  desc_ko: z.string().trim().max(1000).default(''),
  included_uz: z.union([z.array(z.string()), z.string()]).default([]),
  included_ru: z.union([z.array(z.string()), z.string()]).default([]),
  included_en: z.union([z.array(z.string()), z.string()]).default([]),
  included_ko: z.union([z.array(z.string()), z.string()]).default([]),
  excluded_uz: z.union([z.array(z.string()), z.string()]).default([]),
  excluded_ru: z.union([z.array(z.string()), z.string()]).default([]),
  excluded_en: z.union([z.array(z.string()), z.string()]).default([]),
  excluded_ko: z.union([z.array(z.string()), z.string()]).default([]),
  duration_uz: z.string().trim().max(120).default(''),
  duration_ru: z.string().trim().max(120).default(''),
  duration_en: z.string().trim().max(120).default(''),
  duration_ko: z.string().trim().max(120).default(''),
  priceNote_uz: z.string().trim().max(150).default(''),
  priceNote_ru: z.string().trim().max(150).default(''),
  priceNote_en: z.string().trim().max(150).default(''),
  priceNote_ko: z.string().trim().max(150).default(''),
});

export const articleSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  category: z.enum(ARTICLE_CATEGORIES).default('article'),
  coverImage: z.string().trim().max(500).refine(isSafeUrlOrPath, 'Unsafe URL').default(''),
  youtubeUrl: z
    .string()
    .trim()
    .max(500)
    .nullable()
    .optional()
    .or(z.literal(''))
    .refine(isSafeUrlOrPath, 'Unsafe URL'),
  authorName: z.string().trim().max(120).default(''),
  isPublished: z.boolean().default(false),
  publishedAt: z.string().nullable().optional(),
  title_uz: z.string().trim().min(1).max(200),
  title_ru: z.string().trim().max(200).default(''),
  title_en: z.string().trim().max(200).default(''),
  title_ko: z.string().trim().max(200).default(''),
  body_uz: z.string().default(''),
  body_ru: z.string().default(''),
  body_en: z.string().default(''),
  body_ko: z.string().default(''),
  metaTitle_uz: z.string().trim().max(180).default(''),
  metaTitle_ru: z.string().trim().max(180).default(''),
  metaTitle_en: z.string().trim().max(180).default(''),
  metaTitle_ko: z.string().trim().max(180).default(''),
  metaDesc_uz: z.string().trim().max(320).default(''),
  metaDesc_ru: z.string().trim().max(320).default(''),
  metaDesc_en: z.string().trim().max(320).default(''),
  metaDesc_ko: z.string().trim().max(320).default(''),
});

export const reviewSchema = z.object({
  patientName: z.string().trim().min(1).max(120),
  isAnonymous: z.boolean().default(false),
  country: z.string().trim().min(1).max(80),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  directionSlug: z.string().trim().min(1).max(80),
  resultImages: z.preprocess(
    (val) => (typeof val === 'string' ? parseStringArray(val) : val),
    z.array(z.string().refine(isSafeUrlOrPath, 'Unsafe URL')).max(4).default([])
  ),
  videoUrl: z
    .string()
    .trim()
    .max(500)
    .nullable()
    .optional()
    .or(z.literal(''))
    .refine(isSafeUrlOrPath, 'Unsafe URL'),
  reviewDate: z.string().optional(),
  isPublished: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  reviewText_uz: z.string().trim().max(3000).default(''),
  reviewText_ru: z.string().trim().max(3000).default(''),
  reviewText_en: z.string().trim().max(3000).default(''),
  reviewText_ko: z.string().trim().max(3000).default(''),
});

export const clinicSchema = z.object({
  name: z.string().trim().min(1).max(160),
  logo: z.string().trim().max(500).refine(isSafeUrlOrPath, 'Unsafe URL').default(''),
  websiteUrl: z
    .string()
    .trim()
    .max(500)
    .nullable()
    .optional()
    .or(z.literal(''))
    .refine(isSafeUrlOrPath, 'Unsafe URL'),
  directionSlugs: z.preprocess(
    (val) => (typeof val === 'string' ? parseStringArray(val) : val),
    z.array(z.string()).default([])
  ),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
  city_uz: z.string().trim().max(100).default(''),
  city_ru: z.string().trim().max(100).default(''),
  city_en: z.string().trim().max(100).default(''),
  city_ko: z.string().trim().max(100).default(''),
  desc_uz: z.string().trim().max(1000).default(''),
  desc_ru: z.string().trim().max(1000).default(''),
  desc_en: z.string().trim().max(1000).default(''),
  desc_ko: z.string().trim().max(1000).default(''),
});

export const teamMemberSchema = z.object({
  photo: z.string().trim().max(500).refine(isSafeUrlOrPath, 'Unsafe URL').default(''),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
  name_uz: z.string().trim().min(1).max(120),
  name_ru: z.string().trim().max(120).default(''),
  name_en: z.string().trim().max(120).default(''),
  name_ko: z.string().trim().max(120).default(''),
  position_uz: z.string().trim().max(150).default(''),
  position_ru: z.string().trim().max(150).default(''),
  position_en: z.string().trim().max(150).default(''),
  position_ko: z.string().trim().max(150).default(''),
  bio_uz: z.string().trim().max(1000).default(''),
  bio_ru: z.string().trim().max(1000).default(''),
  bio_en: z.string().trim().max(1000).default(''),
  bio_ko: z.string().trim().max(1000).default(''),
});

export const siteSettingsSchema = z.object({
  office_phone: z.string().trim().max(60).optional(),
  mobile_phone: z.string().trim().max(60).optional(),
  address_uz: z.string().trim().max(300).optional(),
  address_ru: z.string().trim().max(300).optional(),
  address_en: z.string().trim().max(300).optional(),
  address_ko: z.string().trim().max(300).optional(),
  work_hours_uz: z.string().trim().max(300).optional(),
  work_hours_ru: z.string().trim().max(300).optional(),
  work_hours_en: z.string().trim().max(300).optional(),
  work_hours_ko: z.string().trim().max(300).optional(),
  telegram_url: z.string().trim().max(300).refine(isSafeUrlOrPath, 'Unsafe URL').optional(),
  whatsapp_url: z.string().trim().max(300).refine(isSafeUrlOrPath, 'Unsafe URL').optional(),
  kakao_url: z.string().trim().max(300).refine(isSafeUrlOrPath, 'Unsafe URL').optional(),
  google_maps_embed: z.string().trim().max(1000).optional(),
  google_maps_link: z.string().trim().max(500).refine(isSafeUrlOrPath, 'Unsafe URL').optional(),
  kakao_maps_link: z.string().trim().max(500).refine(isSafeUrlOrPath, 'Unsafe URL').optional(),
  registration_number: z.string().trim().max(120).optional(),
  certificate_expiry: z.string().trim().max(80).optional(),
  business_number: z.string().trim().max(120).optional(),
  certificates: z.union([z.array(CertificateItemSchema), z.string()]).optional(),
  logo: z.string().trim().max(500).refine(isSafeUrlOrPath, 'Unsafe URL').optional(),
  mission_text_uz: z.string().max(8000).optional(),
  mission_text_ru: z.string().max(8000).optional(),
  mission_text_en: z.string().max(8000).optional(),
  mission_text_ko: z.string().max(8000).optional(),
  stats: z.union([z.array(StatItemSchema), z.string()]).optional(),
  team_visible: z.union([z.boolean(), z.string()]).optional(),
});
