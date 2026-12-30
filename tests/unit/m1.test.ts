import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { afterAll, describe, expect, it } from 'vitest';
import {
  CANONICAL_DIRECTION_SLUGS,
  formatLocalizedDate,
  getLocalizedField,
  isValidLocale,
  LOCALES,
} from '@/lib/i18n-helpers';
import {
  parseBooleanSetting,
  parseCertificates,
  parseFaqs,
  parseStats,
  parseStringArray,
  stringifyCertificates,
  stringifyFaqs,
  stringifyStats,
  stringifyStringArray,
} from '@/lib/serializers';
import { leadSubmitSchema, normalizePhone } from '@/lib/validators';
import {
  extractYouTubeId,
  getYouTubeNoCookieUrl,
  sanitizeHtmlContent,
  sanitizePlainText,
} from '@/lib/sanitize';
import { signSessionEdge, verifySessionEdge } from '@/lib/session-edge';
import { reviewCountryCode } from '@/lib/countries';
import { prisma } from '@/lib/prisma';

const ROOT_DIR = path.resolve(__dirname, '../..');

function collectLeafPaths(obj: unknown, prefix = ''): Map<string, string> {
  const result = new Map<string, string>();
  if (typeof obj === 'string') {
    result.set(prefix, obj);
    return result;
  }
  if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
    for (const [key, val] of Object.entries(obj as Record<string, unknown>)) {
      const nextKey = prefix ? `${prefix}.${key}` : key;
      for (const [leafKey, leafVal] of collectLeafPaths(val, nextKey)) {
        result.set(leafKey, leafVal);
      }
    }
  }
  return result;
}

describe('M1 Foundation Unit & Seed Verification', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('1. i18n-helpers', () => {
    it('validates canonical locales', () => {
      expect(LOCALES).toEqual(['en', 'ko', 'ru', 'uz']);
      expect(isValidLocale('uz')).toBe(true);
      expect(isValidLocale('ko')).toBe(true);
      expect(isValidLocale('fr')).toBe(false);
      expect(isValidLocale(null)).toBe(false);
    });

    it('maps review countries typed in Uzbek to message keys', () => {
      expect(reviewCountryCode("O'zbekiston")).toBe('uz');
      expect(reviewCountryCode('O‘zbekiston')).toBe('uz');
      expect(reviewCountryCode("Qirg'iziston")).toBe('kg');
      expect(reviewCountryCode('Rossiya ')).toBe('ru');
      expect(reviewCountryCode('Mongolia')).toBeUndefined();
      expect(reviewCountryCode('constructor')).toBeUndefined();
    });

    it('resolves localized fields with uz fallback chain', () => {
      const record = {
        name_uz: 'Salom',
        name_ru: 'Привет',
        name_en: '',
        name_ko: '   ',
      };
      expect(getLocalizedField(record, 'name', 'ru')).toBe('Привет');
      expect(getLocalizedField(record, 'name', 'ko')).toBe('Salom');

      const partialRecord = {
        name_uz: '',
        name_ru: '',
        name_en: 'Hello',
        name_ko: '',
      };
      expect(getLocalizedField(partialRecord, 'name', 'uz')).toBe('Hello');
      expect(getLocalizedField({ name_uz: '' }, 'name', 'uz')).toBe('');
    });

    it('formats UTC dates deterministically across all 4 locales', () => {
      const dt = '2026-11-25T12:00:00Z';
      expect(formatLocalizedDate(dt, 'uz')).toBe('25 noyabr, 2026');
      expect(formatLocalizedDate(dt, 'ru')).toBe('25 ноября 2026');
      expect(formatLocalizedDate(dt, 'en')).toBe('Nov 25, 2026');
      expect(formatLocalizedDate(dt, 'ko')).toBe('2026년 11월 25일');
      expect(formatLocalizedDate(dt, 'uz', { monthOnly: true })).toBe('Noyabr 2026');
    });
  });

  describe('2. messages/{uz,ru,en,ko}.json parity', () => {
    it('maintains 100% leaf key parity and non-empty translations without forbidden claims', () => {
      const maps = Object.fromEntries(
        LOCALES.map((loc) => {
          const filePath = path.join(ROOT_DIR, 'messages', `${loc}.json`);
          const json = JSON.parse(fs.readFileSync(filePath, 'utf8'));
          return [loc, collectLeafPaths(json)];
        })
      ) as Record<(typeof LOCALES)[number], Map<string, string>>;

      const uzKeys = [...maps.uz.keys()].sort();
      expect(uzKeys.length).toBeGreaterThan(100);

      for (const loc of LOCALES) {
        const keys = [...maps[loc].keys()].sort();
        expect(keys).toEqual(uzKeys);

        for (const [k, v] of maps[loc].entries()) {
          expect(v.trim().length, `${loc}:${k} must not be empty`).toBeGreaterThan(0);
          expect(v.toLowerCase()).not.toContain('100% davolanish');
          expect(v.toLowerCase()).not.toContain('kafolatlangan natija');
        }
      }
    });
  });

  describe('3. serializers', () => {
    it('round-trips FAQs and returns [] on malformed JSON', () => {
      const sample = [
        {
          question_uz: 'Savol?',
          answer_uz: 'Javob.',
          question_ru: 'Вопрос?',
          answer_ru: 'Ответ.',
          question_en: 'Question?',
          answer_en: 'Answer.',
          question_ko: '질문?',
          answer_ko: '답변.',
        },
      ];
      const serialized = stringifyFaqs(sample);
      expect(parseFaqs(serialized)).toEqual(sample);
      expect(parseFaqs('[{"foo":1}]')).toEqual([]);
      expect(parseFaqs('{bad-json')).toEqual([]);
      expect(parseFaqs(null)).toEqual([]);
    });

    it('parses JSON string arrays and newline-delimited admin strings', () => {
      expect(parseStringArray('["Passport", "MRI"]')).toEqual(['Passport', 'MRI']);
      expect(parseStringArray('{}')).toEqual([]);
      expect(parseStringArray('[123]')).toEqual([]);
      expect(parseStringArray('[broken')).toEqual([]);
      expect(parseStringArray('Passport\n\nMRI\r\nBlood Test')).toEqual([
        'Passport',
        'MRI',
        'Blood Test',
      ]);
      expect(stringifyStringArray(['  A ', '', 'B '])).toBe('["A","B"]');
    });

    it('parses certificates, stats, and boolean settings safely', () => {
      const certs = [
        {
          url: '/images/certificates/mohw-certificate-1.webp',
          title_uz: 'Sertifikat',
          title_ru: 'Сертификат',
          title_en: 'Certificate',
          title_ko: '등록증',
        },
      ];
      expect(parseCertificates(stringifyCertificates(certs))).toEqual(certs);

      const stats = [
        {
          value: '15+',
          label_uz: 'Shifoxonalar',
          label_ru: 'Клиники',
          label_en: 'Hospitals',
          label_ko: '병원',
        },
      ];
      expect(parseStats(stringifyStats(stats))).toEqual(stats);
      expect(parseBooleanSetting('true', false)).toBe(true);
      expect(parseBooleanSetting('false', true)).toBe(false);
      expect(parseBooleanSetting(undefined, true)).toBe(true);
    });
  });

  describe('4. validators', () => {
    it('normalizes and validates patient leads', () => {
      expect(normalizePhone('+998 (90) 123-45-67')).toBe('+998901234567');

      const res = leadSubmitSchema.safeParse({
        name: 'Alisher Valiyev',
        phone: '+998 (90) 123-45-67',
        country: 'uz',
        messenger: 'telegram',
        direction: 'check-up',
        message: 'Check-up haqida ma’lumot kerak',
        language: 'uz',
        type: 'patient',
        privacyAccepted: true,
        honeypot: '',
      });
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data.phone).toBe('+998901234567');
      }
    });

    it('rejects invalid phone, unchecked privacy, non-empty honeypot, and oversized message', () => {
      expect(
        leadSubmitSchema.safeParse({
          name: 'Ali',
          phone: '123',
          privacyAccepted: true,
          honeypot: '',
        }).success
      ).toBe(false);

      expect(
        leadSubmitSchema.safeParse({
          name: 'Ali',
          phone: '+998901234567',
          privacyAccepted: false,
          honeypot: '',
        }).success
      ).toBe(false);

      expect(
        leadSubmitSchema.safeParse({
          name: 'Ali',
          phone: '+998901234567',
          privacyAccepted: true,
          honeypot: 'bot-filled',
        }).success
      ).toBe(false);

      expect(
        leadSubmitSchema.safeParse({
          name: 'Ali',
          phone: '+998901234567',
          message: 'a'.repeat(1001),
          privacyAccepted: true,
          honeypot: '',
        }).success
      ).toBe(false);
    });

    it('validates B2B leads requiring companyName, email, and activityType', () => {
      expect(
        leadSubmitSchema.safeParse({
          name: 'Partner',
          phone: '+821067805101',
          type: 'b2b',
          privacyAccepted: true,
          honeypot: '',
        }).success
      ).toBe(false);

      expect(
        leadSubmitSchema.safeParse({
          name: 'Partner',
          phone: '+821067805101',
          type: 'b2b',
          companyName: 'MedTour Tashkent',
          email: 'partner@medtour.uz',
          activityType: 'travelAgency',
          privacyAccepted: true,
          honeypot: '',
        }).success
      ).toBe(true);
    });
  });

  describe('5. sanitize & youtube-nocookie', () => {
    it('strips scripts, event handlers, javascript: URIs, and non-YouTube iframes', () => {
      const dirty =
        '<h2>Sarlavha</h2><p>Matn <strong>qalin</strong></p><script>alert(1)</script><img src="https://example.com/a.webp" onerror="alert(2)" /><a href="javascript:alert(3)" target="_blank">Bad</a><a href="https://example.com" target="_blank">Good</a><iframe src="https://evil.com/embed"></iframe><iframe src="https://www.youtube.com/watch?v=M7lc1UVf-VE"></iframe>';
      const clean = sanitizeHtmlContent(dirty);

      expect(clean).toContain('<h2>Sarlavha</h2>');
      expect(clean).toContain('<strong>qalin</strong>');
      expect(clean).not.toContain('<script>');
      expect(clean).not.toContain('onerror');
      expect(clean).not.toContain('javascript:');
      expect(clean).not.toContain('evil.com');
      expect(clean).toContain('rel="noopener noreferrer"');
      expect(clean).toContain('https://www.youtube-nocookie.com/embed/M7lc1UVf-VE');
      expect(sanitizeHtmlContent('<a href="//evil.com">x</a>')).toBe('<a>x</a>');
      expect(sanitizePlainText('<b>Hello</b> world!')).toBe('Hello world!');
      expect(sanitizePlainText('Travel & Escort')).toBe('Travel & Escort');
      expect(sanitizePlainText('Travel &amp; Escort')).toBe('Travel & Escort');
      expect(sanitizePlainText('&lt;script&gt;')).not.toContain('<');
      expect(sanitizePlainText('&amp;lt;script&amp;gt;')).not.toContain('<');
    });

    it('converts valid YouTube URLs to youtube-nocookie.com and rejects invalid ones', () => {
      expect(extractYouTubeId('https://youtu.be/M7lc1UVf-VE')).toBe('M7lc1UVf-VE');
      expect(getYouTubeNoCookieUrl('https://www.youtube.com/watch?v=M7lc1UVf-VE')).toBe(
        'https://www.youtube-nocookie.com/embed/M7lc1UVf-VE'
      );
      expect(getYouTubeNoCookieUrl('https://www.youtube.com/shorts/M7lc1UVf-VE')).toBe(
        'https://www.youtube-nocookie.com/embed/M7lc1UVf-VE'
      );
      expect(getYouTubeNoCookieUrl('https://vimeo.com/123456')).toBeNull();
    });
  });

  describe('6. session-edge JWT', () => {
    it('signs and verifies Edge JWT tokens and rejects tampered tokens', async () => {
      const token = await signSessionEdge({
        sub: '1',
        email: 'admin@kmb-korea.com',
        name: 'KMB Administrator',
      });
      const verified = await verifySessionEdge(token);
      expect(verified).not.toBeNull();
      expect(verified?.sub).toBe('1');
      expect(verified?.email).toBe('admin@kmb-korea.com');
      expect(verified?.name).toBe('KMB Administrator');

      expect(await verifySessionEdge(`${token}tampered`)).toBeNull();
      expect(await verifySessionEdge('')).toBeNull();
      expect(await verifySessionEdge(null)).toBeNull();
    });
  });

  describe('7. Seeded SQLite database & generated assets', () => {
    it('contains 6 canonical directions in order', async () => {
      const directions = await prisma.direction.findMany({
        orderBy: { sortOrder: 'asc' },
      });
      expect(directions).toHaveLength(6);
      expect(directions.map((d) => d.slug)).toEqual([...CANONICAL_DIRECTION_SLUGS]);
    });

    it('contains 4 tariffs with zero dollar signs', async () => {
      const tariffs = await prisma.tariff.findMany({ orderBy: { sortOrder: 'asc' } });
      expect(tariffs.length).toBeGreaterThanOrEqual(3);
      expect(tariffs).toHaveLength(4);
      for (const tariff of tariffs) {
        expect(JSON.stringify(tariff)).not.toContain('$');
      }
    });

    it('contains 4 articles covering all categories including video', async () => {
      const articles = await prisma.article.findMany();
      expect(articles).toHaveLength(4);
      const categories = new Set(articles.map((a) => a.category));
      expect(categories).toEqual(new Set(['article', 'advice', 'video', 'travel-guide']));
      const videoArticle = articles.find((a) => a.category === 'video');
      expect(getYouTubeNoCookieUrl(videoArticle?.youtubeUrl)).not.toBeNull();
    });

    it('contains 5 reviews (including anonymous), 4 clinics, 3 team members, SiteSettings, and bcrypt AdminUser', async () => {
      const reviews = await prisma.review.findMany();
      expect(reviews).toHaveLength(5);
      expect(reviews.some((r) => r.isAnonymous)).toBe(true);

      const clinics = await prisma.clinic.findMany();
      expect(clinics).toHaveLength(4);

      const team = await prisma.teamMember.findMany();
      expect(team).toHaveLength(3);

      const officePhone = await prisma.siteSetting.findUnique({
        where: { key: 'office_phone' },
      });
      const certExpiry = await prisma.siteSetting.findUnique({
        where: { key: 'certificate_expiry' },
      });
      expect(officePhone?.value).toBe('+82-31-884-5101');
      expect(certExpiry?.value).toBeTruthy();

      const adminEmail = process.env.ADMIN_DEFAULT_EMAIL || 'admin@kmb-korea.com';
      const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'AdminKmb2026!';
      const admin = await prisma.adminUser.findUnique({ where: { email: adminEmail } });
      expect(admin).not.toBeNull();
      expect(admin?.passwordHash).toMatch(/^\$2[ab]\$/);
      expect(await bcrypt.compare(adminPassword, admin!.passwordHash)).toBe(true);
    });

    it('has all required generated placeholder assets under public/', () => {
      const requiredFiles = [
        'public/favicon.ico',
        'public/apple-touch-icon.png',
        'public/images/logo-dark.svg',
        'public/images/logo-light.svg',
        'public/images/og-default.png',
        'public/images/hero-bg.webp',
        'public/images/about-office.webp',
        'public/images/directions/check-up.webp',
        'public/images/directions/oncology.webp',
        'public/images/directions/orthopedics.webp',
        'public/images/directions/plastic-surgery.webp',
        'public/images/directions/general-treatment.webp',
        'public/images/directions/travel-escort.webp',
        'public/images/clinics/samsung-medical.svg',
        'public/images/clinics/asan-medical.svg',
        'public/images/clinics/severance-hospital.svg',
        'public/images/clinics/snuh.svg',
        'public/images/library/checkup-guide.webp',
        'public/images/library/oncology-korea.webp',
        'public/images/library/seoul-travel-tips.webp',
        'public/images/library/medical-video-thumb.webp',
        'public/images/certificates/mohw-certificate-1.webp',
        'public/images/certificates/business-license-2.webp',
        'public/images/team/team-1.webp',
        'public/images/team/team-2.webp',
        'public/images/team/team-3.webp',
        'public/images/reviews/review-result-1.webp',
        'public/images/reviews/review-result-2.webp',
        'public/uploads/.gitkeep',
      ];

      for (const rel of requiredFiles) {
        const full = path.join(ROOT_DIR, rel);
        expect(fs.existsSync(full), `Missing asset: ${rel}`).toBe(true);
        if (!rel.endsWith('.gitkeep')) {
          expect(fs.statSync(full).size, `Empty asset: ${rel}`).toBeGreaterThan(0);
        }
      }
    });
  });
});
