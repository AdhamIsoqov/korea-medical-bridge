import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdminMutation, requireAdminSession } from '@/lib/auth';
import { siteSettingsSchema } from '@/lib/admin-validators';
import { sanitizeHtmlContent, sanitizePlainText } from '@/lib/sanitize';
import {
  parseBooleanSetting,
  parseCertificates,
  parseStats,
  stringifyCertificates,
  stringifyStats,
} from '@/lib/serializers';
import { DEFAULT_SITE_SETTINGS, SiteSettingsData } from '@/lib/site-settings';
import { extractSafeGoogleMapsEmbed, zodErrorResponse } from '@/lib/api-utils';

export const dynamic = 'force-dynamic';

const STRING_KEYS = [
  'office_phone',
  'mobile_phone',
  'address_uz',
  'address_ru',
  'address_en',
  'address_ko',
  'work_hours_uz',
  'work_hours_ru',
  'work_hours_en',
  'work_hours_ko',
  'telegram_url',
  'whatsapp_url',
  'kakao_url',
  'google_maps_embed',
  'google_maps_link',
  'kakao_maps_link',
  'registration_number',
  'certificate_expiry',
  'business_number',
  'logo',
] as const;

const HTML_KEYS = [
  'mission_text_uz',
  'mission_text_ru',
  'mission_text_en',
  'mission_text_ko',
] as const;

async function readAllAdminSettings(): Promise<SiteSettingsData> {
  const rows = await prisma.siteSetting.findMany();
  const map = new Map(rows.map((r) => [r.key, r.value]));

  const readString = (key: (typeof STRING_KEYS)[number] | (typeof HTML_KEYS)[number]) => {
    if (map.has(key)) {
      return map.get(key) ?? '';
    }
    return DEFAULT_SITE_SETTINGS[key];
  };

  return {
    office_phone: readString('office_phone'),
    mobile_phone: readString('mobile_phone'),
    address_uz: readString('address_uz'),
    address_ru: readString('address_ru'),
    address_en: readString('address_en'),
    address_ko: readString('address_ko'),
    work_hours_uz: readString('work_hours_uz'),
    work_hours_ru: readString('work_hours_ru'),
    work_hours_en: readString('work_hours_en'),
    work_hours_ko: readString('work_hours_ko'),
    telegram_url: readString('telegram_url'),
    whatsapp_url: readString('whatsapp_url'),
    kakao_url: readString('kakao_url'),
    google_maps_embed: readString('google_maps_embed'),
    google_maps_link: readString('google_maps_link'),
    kakao_maps_link: readString('kakao_maps_link'),
    registration_number: readString('registration_number'),
    certificate_expiry: readString('certificate_expiry'),
    business_number: readString('business_number'),
    certificates: map.has('certificates')
      ? parseCertificates(map.get('certificates'))
      : DEFAULT_SITE_SETTINGS.certificates,
    logo: readString('logo'),
    mission_text_uz: readString('mission_text_uz'),
    mission_text_ru: readString('mission_text_ru'),
    mission_text_en: readString('mission_text_en'),
    mission_text_ko: readString('mission_text_ko'),
    stats: map.has('stats') ? parseStats(map.get('stats')) : DEFAULT_SITE_SETTINGS.stats,
    team_visible: map.has('team_visible')
      ? parseBooleanSetting(map.get('team_visible'), true)
      : DEFAULT_SITE_SETTINGS.team_visible,
  };
}

export async function GET(req: NextRequest) {
  const session = await requireAdminSession(req);
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const settings = await readAllAdminSettings();
  return NextResponse.json({
    success: true,
    settings,
    ...settings,
  });
}

const SAFE_EXTERNAL_URL_KEYS = new Set([
  'telegram_url',
  'whatsapp_url',
  'kakao_url',
  'google_maps_link',
  'kakao_maps_link',
]);

function isSafeExternalSettingUrl(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed) return true;
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'tg:';
  } catch {
    return false;
  }
}

export async function PUT(req: NextRequest) {
  const guard = await guardAdminMutation(req);
  if ('error' in guard) return guard.error;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Noto‘g‘ri JSON' }, { status: 400 });
  }

  const parsed = siteSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const s = parsed.data;
  const urlKeys = [
    'telegram_url',
    'whatsapp_url',
    'kakao_url',
    'google_maps_link',
    'kakao_maps_link',
  ] as const;

  for (const uKey of urlKeys) {
    const rawVal = s[uKey];
    if (typeof rawVal === 'string' && rawVal.trim().length > 0) {
      try {
        const parsedUrl = new URL(rawVal.trim());
        if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
          return NextResponse.json(
            {
              success: false,
              error: 'Validatsiya xatosi',
              errors: { [uKey]: 'Faqat http:// yoki https:// havolalar ruxsat etiladi' },
            },
            { status: 422 }
          );
        }
      } catch {
        return NextResponse.json(
          {
            success: false,
            error: 'Validatsiya xatosi',
            errors: { [uKey]: 'Noto‘g‘ri havola formati' },
          },
          { status: 422 }
        );
      }
    }
  }
  const entries: Array<{ key: string; value: string }> = [];

  for (const key of STRING_KEYS) {
    const val = s[key];
    if (val === undefined) continue;
    if (SAFE_EXTERNAL_URL_KEYS.has(key) && !isSafeExternalSettingUrl(val)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validatsiya xatosi',
          errors: { [key]: 'Faqat xavfsiz http/https havola ruxsat etiladi' },
        },
        { status: 422 }
      );
    }
    if (key === 'google_maps_embed') {
      entries.push({ key, value: extractSafeGoogleMapsEmbed(val) });
    } else {
      entries.push({ key, value: sanitizePlainText(val) });
    }
  }

  for (const key of HTML_KEYS) {
    const val = s[key];
    if (val === undefined) continue;
    entries.push({ key, value: sanitizeHtmlContent(val) });
  }

  if (s.certificates !== undefined) {
    const certs =
      typeof s.certificates === 'string'
        ? parseCertificates(s.certificates)
        : s.certificates;
    const sanitizedCerts = certs.map((item) => ({
      url: sanitizePlainText(item.url),
      title_uz: sanitizePlainText(item.title_uz),
      title_ru: sanitizePlainText(item.title_ru),
      title_en: sanitizePlainText(item.title_en),
      title_ko: sanitizePlainText(item.title_ko),
    }));
    entries.push({ key: 'certificates', value: stringifyCertificates(sanitizedCerts) });
  }

  if (s.stats !== undefined) {
    const statsList = typeof s.stats === 'string' ? parseStats(s.stats) : s.stats;
    const sanitizedStats = statsList.map((item) => ({
      value: sanitizePlainText(item.value),
      label_uz: sanitizePlainText(item.label_uz),
      label_ru: sanitizePlainText(item.label_ru),
      label_en: sanitizePlainText(item.label_en),
      label_ko: sanitizePlainText(item.label_ko),
    }));
    entries.push({ key: 'stats', value: stringifyStats(sanitizedStats) });
  }

  if (s.team_visible !== undefined) {
    const boolVal = parseBooleanSetting(s.team_visible, true);
    entries.push({ key: 'team_visible', value: boolVal ? 'true' : 'false' });
  }

  if (entries.length > 0) {
    await prisma.$transaction(
      entries.map(({ key, value }) =>
        prisma.siteSetting.upsert({
          where: { key },
          update: { value },
          create: { key, value },
        })
      )
    );
  }

  const settings = await readAllAdminSettings();
  return NextResponse.json({
    success: true,
    settings,
    ...settings,
  });
}
