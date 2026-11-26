import { prisma } from './prisma';
import {
  CertificateItem,
  parseBooleanSetting,
  parseCertificates,
  parseStats,
  StatItem,
} from './serializers';

export interface SiteSettingsData {
  office_phone: string;
  mobile_phone: string;
  address_uz: string;
  address_ru: string;
  address_en: string;
  address_ko: string;
  work_hours_uz: string;
  work_hours_ru: string;
  work_hours_en: string;
  work_hours_ko: string;
  telegram_url: string;
  whatsapp_url: string;
  kakao_url: string;
  google_maps_embed: string;
  google_maps_link: string;
  kakao_maps_link: string;
  registration_number: string;
  certificate_expiry: string;
  business_number: string;
  certificates: CertificateItem[];
  logo: string;
  mission_text_uz: string;
  mission_text_ru: string;
  mission_text_en: string;
  mission_text_ko: string;
  stats: StatItem[];
  team_visible: boolean;
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  office_phone: '+82-31-884-5101',
  mobile_phone: '+82-10-6780-5101',
  address_uz: "Koreya Respublikasi, Kyonggi-do viloyati, Yeoju shahri, Yeoheung-ro ko'chasi, 89-uy, 1-qavat",
  address_ru: 'Республика Корея, провинция Кёнгидо, г. Ёджу, ул. Ёхын-ро 89, 1 этаж',
  address_en: '1F, 89 Yeoheung-ro, Yeoju-si, Gyeonggi-do, Republic of Korea',
  address_ko: '경기도 여주시 여흥로 89, 1층',
  work_hours_uz: 'Dushanba–Juma, 09:00–18:00 (KST) / 04:00–13:00 (UZT)',
  work_hours_ru: 'Пн–Пт, 09:00–18:00 (KST) / 04:00–13:00 (UZT)',
  work_hours_en: 'Mon–Fri, 09:00–18:00 (KST) / 04:00–13:00 (UZT)',
  work_hours_ko: '월–금, 09:00–18:00 (KST) / 04:00–13:00 (UZT)',
  telegram_url: 'https://t.me/koreamedicalbridge',
  whatsapp_url: 'https://wa.me/821067805101',
  kakao_url: 'https://open.kakao.com/o/koreamedicalbridge',
  google_maps_embed:
    'https://maps.google.com/maps?q=%EA%B2%BD%EA%B8%B0%EB%8F%84%20%EC%97%AC%EC%A3%BC%EC%8B%9C%20%EC%97%AC%ED%9D%A5%EB%A1%9C%2089&t=&z=15&ie=UTF8&iwloc=&output=embed',
  google_maps_link:
    'https://maps.google.com/?q=%EA%B2%BD%EA%B8%B0%EB%8F%84+%EC%97%AC%EC%A3%BC%EB%8B%9C+%EC%97%AC%ED%9D%A5%EB%A1%9C+89',
  kakao_maps_link:
    'https://map.kakao.com/?q=%EA%B2%BD%EA%B8%B0%EB%8F%84+%EC%97%AC%EC%A3%BC%EC%8B%9C+%EC%97%AC%ED%9D%A5%EB%A1%9C+89',
  registration_number: 'A-2025-0001089',
  certificate_expiry: '2028-12-31',
  business_number: '126-86-05101',
  certificates: [],
  logo: '/images/logo-dark.svg',
  mission_text_uz: '',
  mission_text_ru: '',
  mission_text_en: '',
  mission_text_ko: '',
  stats: [],
  team_visible: true,
};

export async function getSiteSettingsSafe(): Promise<SiteSettingsData> {
  try {
    const rows = await prisma.siteSetting.findMany();
    if (!rows.length) {
      return DEFAULT_SITE_SETTINGS;
    }

    const map = new Map(rows.map((r) => [r.key, r.value]));
    const getStr = (key: keyof SiteSettingsData, fallback: string) => {
      const val = map.get(key);
      return typeof val === 'string' && val.trim().length > 0 ? val : fallback;
    };

    return {
      office_phone: getStr('office_phone', DEFAULT_SITE_SETTINGS.office_phone),
      mobile_phone: getStr('mobile_phone', DEFAULT_SITE_SETTINGS.mobile_phone),
      address_uz: getStr('address_uz', DEFAULT_SITE_SETTINGS.address_uz),
      address_ru: getStr('address_ru', DEFAULT_SITE_SETTINGS.address_ru),
      address_en: getStr('address_en', DEFAULT_SITE_SETTINGS.address_en),
      address_ko: getStr('address_ko', DEFAULT_SITE_SETTINGS.address_ko),
      work_hours_uz: getStr('work_hours_uz', DEFAULT_SITE_SETTINGS.work_hours_uz),
      work_hours_ru: getStr('work_hours_ru', DEFAULT_SITE_SETTINGS.work_hours_ru),
      work_hours_en: getStr('work_hours_en', DEFAULT_SITE_SETTINGS.work_hours_en),
      work_hours_ko: getStr('work_hours_ko', DEFAULT_SITE_SETTINGS.work_hours_ko),
      telegram_url: getStr('telegram_url', DEFAULT_SITE_SETTINGS.telegram_url),
      whatsapp_url: getStr('whatsapp_url', DEFAULT_SITE_SETTINGS.whatsapp_url),
      kakao_url: getStr('kakao_url', DEFAULT_SITE_SETTINGS.kakao_url),
      google_maps_embed: getStr('google_maps_embed', DEFAULT_SITE_SETTINGS.google_maps_embed),
      google_maps_link: getStr('google_maps_link', DEFAULT_SITE_SETTINGS.google_maps_link),
      kakao_maps_link: getStr('kakao_maps_link', DEFAULT_SITE_SETTINGS.kakao_maps_link),
      registration_number: getStr('registration_number', DEFAULT_SITE_SETTINGS.registration_number),
      certificate_expiry: getStr('certificate_expiry', DEFAULT_SITE_SETTINGS.certificate_expiry),
      business_number: getStr('business_number', DEFAULT_SITE_SETTINGS.business_number),
      certificates: parseCertificates(map.get('certificates')),
      logo: getStr('logo', DEFAULT_SITE_SETTINGS.logo),
      mission_text_uz: getStr('mission_text_uz', DEFAULT_SITE_SETTINGS.mission_text_uz),
      mission_text_ru: getStr('mission_text_ru', DEFAULT_SITE_SETTINGS.mission_text_ru),
      mission_text_en: getStr('mission_text_en', DEFAULT_SITE_SETTINGS.mission_text_en),
      mission_text_ko: getStr('mission_text_ko', DEFAULT_SITE_SETTINGS.mission_text_ko),
      stats: parseStats(map.get('stats')),
      team_visible: parseBooleanSetting(map.get('team_visible'), true),
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}
