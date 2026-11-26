import { uniqueId, uniquePhone } from '../helpers/env';

export const FORBIDDEN_MEDICAL_CLAIMS = [
  '100% davolanish',
  'kafolatlangan natija',
  "eng zo'r shifokor",
  'eng zor shifokor',
  '100% гарантия',
  'гарантированный результат',
  '100% cure',
  'guaranteed result',
] as const;

export const OUT_OF_SCOPE_PUBLIC_PATHS = [
  '/uz/checkout',
  '/uz/pay',
  '/uz/login',
  '/uz/register',
  '/uz/profile',
  '/uz/cabinet',
  '/uz/video-call',
] as const;

export const OUT_OF_SCOPE_API_PATHS = [
  '/api/payments',
  '/api/checkout',
  '/api/admin/leads/export',
] as const;

export const XSS_PAYLOADS = {
  scriptAndImg: `<script>window.__xss=1</script><img src="x" onerror="window.__xss=2"><p>Safe E2E Content</p>`,
  scriptAndHref: `<p>Article E2E Text</p><script>window.__xss=3</script><a href="javascript:alert(1)" onclick="window.__xss=4">BadLink</a>`,
  leadMessage: `<script>window.__leadXss=1</script>Salom Koreya konsultatsiya`,
};

export function makePatientLeadPayload(overrides: Record<string, unknown> = {}) {
  const id = uniqueId('patient');
  return {
    name: `Jasur Test ${id.slice(-5)}`,
    country: "O'zbekiston",
    phone: uniquePhone(),
    messenger: 'telegram',
    direction: 'oncology',
    message: `Test konsultatsiya arizasi ${id}`,
    sourcePage: 'e2e-test',
    language: 'uz',
    type: 'patient' as const,
    privacyAccepted: true,
    turnstile_token: 'mock-turnstile-token',
    honeypot: '',
    ...overrides,
  };
}

export function makeB2BLeadPayload(overrides: Record<string, unknown> = {}) {
  const id = uniqueId('b2b');
  return {
    name: `Bobur Karimov ${id.slice(-5)}`,
    companyName: `Salomatlik Clinic ${id}`,
    email: `partner-${id}@example.com`,
    phone: uniquePhone(),
    country: 'Uzbekistan',
    activityType: 'Clinic',
    messenger: 'telegram',
    direction: 'b2b',
    message: `B2B partnership inquiry ${id}`,
    sourcePage: 'partners',
    language: 'en',
    type: 'b2b' as const,
    privacyAccepted: true,
    turnstile_token: 'mock-turnstile-token',
    honeypot: '',
    ...overrides,
  };
}

export function makeDirectionFixture(slug: string, opts: { partialUzOnly?: boolean } = {}) {
  const base = {
    slug,
    sortOrder: 99,
    isActive: true,
    coverImage: '/images/og-default.png',
    name_uz: `E2E Yo'nalish ${slug}`,
    shortDesc_uz: `Qisqa tavsif ${slug}`,
    body_uz: `<h2>Tibbiy ma'lumot</h2><p>E2E yo'nalish matni ${slug}</p>`,
    docsList_uz: JSON.stringify(['Xorijiy pasport', 'Tibbiy ko‘rik xulosalari']),
    metaTitle_uz: `E2E ${slug}`.slice(0, 55),
    metaDesc_uz: `E2E tavsif ${slug}`.slice(0, 150),
    faqs: JSON.stringify([
      {
        question_uz: 'Davolanish qancha davom etadi?',
        answer_uz: 'Tashxisga qarab 5 dan 14 kungacha.',
        question_ru: opts.partialUzOnly ? '' : 'Сколько длится лечение?',
        answer_ru: opts.partialUzOnly ? '' : 'От 5 до 14 дней.',
        question_en: opts.partialUzOnly ? '' : 'How long does treatment take?',
        answer_en: opts.partialUzOnly ? '' : 'From 5 to 14 days.',
        question_ko: opts.partialUzOnly ? '' : '치료 기간은 얼마나 걸리나요?',
        answer_ko: opts.partialUzOnly ? '' : '5일에서 14일 정도 소요됩니다.',
      },
    ]),
  };

  if (opts.partialUzOnly) {
    return {
      ...base,
      name_ru: '',
      name_en: '',
      name_ko: '   ',
      shortDesc_ru: '',
      shortDesc_en: '',
      shortDesc_ko: '',
      body_ru: '',
      body_en: '',
      body_ko: '',
      docsList_ru: JSON.stringify([]),
      docsList_en: JSON.stringify([]),
      docsList_ko: JSON.stringify([]),
      metaTitle_ru: '',
      metaTitle_en: '',
      metaTitle_ko: '',
      metaDesc_ru: '',
      metaDesc_en: '',
      metaDesc_ko: '',
    };
  }

  return {
    ...base,
    name_ru: `E2E Направление ${slug}`,
    name_en: `E2E Direction ${slug}`,
    name_ko: `E2E 진료과목 ${slug}`,
    shortDesc_ru: `Краткое описание ${slug}`,
    shortDesc_en: `Short summary ${slug}`,
    shortDesc_ko: `간단한 설명 ${slug}`,
    body_ru: `<p>Описание направления ${slug}</p>`,
    body_en: `<p>Direction details ${slug}</p>`,
    body_ko: `<p>진료 안내 ${slug}</p>`,
    docsList_ru: JSON.stringify(['Загранпаспорт', 'Выписка']),
    docsList_en: JSON.stringify(['Passport', 'Medical records']),
    docsList_ko: JSON.stringify(['여권', '진료기록']),
    metaTitle_ru: `E2E ${slug}`.slice(0, 55),
    metaTitle_en: `E2E ${slug}`.slice(0, 55),
    metaTitle_ko: `E2E ${slug}`.slice(0, 55),
    metaDesc_ru: `E2E описание ${slug}`.slice(0, 150),
    metaDesc_en: `E2E description ${slug}`.slice(0, 150),
    metaDesc_ko: `E2E 설명 ${slug}`.slice(0, 150),
  };
}

export function makeTariffFixture(tag: string, overrides: Record<string, unknown> = {}) {
  return {
    sortOrder: 99,
    isPopular: false,
    isActive: true,
    name_uz: `E2E Tarif ${tag}`,
    name_ru: `E2E Тариф ${tag}`,
    name_en: `E2E Tariff ${tag}`,
    name_ko: `E2E 패키지 ${tag}`,
    desc_uz: `Individual tibbiy xizmat paketi ${tag}`,
    desc_ru: `Индивидуальный пакет ${tag}`,
    desc_en: `Individual care package ${tag}`,
    desc_ko: `맞춤형 케어 패키지 ${tag}`,
    included_uz: JSON.stringify(['Kutib olish', 'Tarjimon xizmati']),
    included_ru: JSON.stringify(['Трансфер', 'Переводчик']),
    included_en: JSON.stringify(['Airport pickup', 'Interpreter']),
    included_ko: JSON.stringify(['공항 픽업', '통역 지원']),
    excluded_uz: JSON.stringify(['Aviachipta']),
    excluded_ru: JSON.stringify(['Авиабилет']),
    excluded_en: JSON.stringify(['Flight ticket']),
    excluded_ko: JSON.stringify(['항공권']),
    duration_uz: '7 kun',
    duration_ru: '7 дней',
    duration_en: '7 days',
    duration_ko: '7일',
    priceNote_uz: 'Narx individual hisoblanadi',
    priceNote_ru: 'Стоимость рассчитывается индивидуально',
    priceNote_en: 'Price calculated individually',
    priceNote_ko: '비용은 개별 산정됩니다',
    ...overrides,
  };
}

export function makeArticleFixture(slug: string, opts: { partialUzOnly?: boolean } = {}, overrides: Record<string, unknown> = {}) {
  const base = {
    slug,
    category: 'article',
    coverImage: '/images/og-default.png',
    youtubeUrl: '',
    authorName: 'KMB Editorial',
    isPublished: true,
    publishedAt: new Date().toISOString(),
    title_uz: `E2E Maqola ${slug}`,
    body_uz: `<h2>Maqola sarlavhasi</h2><p>Koreyada tibbiy diagnostika haqida foydali ma'lumot ${slug}.</p><blockquote>Eslatma matni</blockquote><ul><li>Birinchi band</li></ul>`,
    metaTitle_uz: `E2E Maqola ${slug}`.slice(0, 55),
    metaDesc_uz: `E2E maqola tavsifi ${slug}`.slice(0, 150),
  };

  if (opts.partialUzOnly) {
    return {
      ...base,
      title_ru: '',
      title_en: '',
      title_ko: '   ',
      body_ru: '',
      body_en: '',
      body_ko: '',
      metaTitle_ru: '',
      metaTitle_en: '',
      metaTitle_ko: '',
      metaDesc_ru: '',
      metaDesc_en: '',
      metaDesc_ko: '',
      ...overrides,
    };
  }

  return {
    ...base,
    title_ru: `E2E Статья ${slug}`,
    title_en: `E2E Article ${slug}`,
    title_ko: `E2E 칼럼 ${slug}`,
    body_ru: `<p>Полезная информация о медицине в Корее ${slug}.</p>`,
    body_en: `<p>Useful medical guide in Korea ${slug}.</p>`,
    body_ko: `<p>한국 의료 안내 ${slug}.</p>`,
    metaTitle_ru: `E2E Статья ${slug}`.slice(0, 55),
    metaTitle_en: `E2E Article ${slug}`.slice(0, 55),
    metaTitle_ko: `E2E 칼럼 ${slug}`.slice(0, 55),
    metaDesc_ru: `E2E описание статьи ${slug}`.slice(0, 150),
    metaDesc_en: `E2E article summary ${slug}`.slice(0, 150),
    metaDesc_ko: `E2E 칼럼 요약 ${slug}`.slice(0, 150),
    ...overrides,
  };
}

export function makeReviewFixture(tag: string, overrides: Record<string, unknown> = {}) {
  return {
    patientName: `SecretPatient_${tag}`,
    isAnonymous: true,
    country: "O'zbekiston",
    rating: 5,
    directionSlug: 'oncology',
    resultImages: JSON.stringify([]),
    videoUrl: '',
    reviewDate: new Date().toISOString(),
    isPublished: true,
    sortOrder: 99,
    reviewText_uz: `KMB jamoasiga katta rahmat! Koreyada tekshiruv va tarjimonlik juda yaxshi tashkil qilindi (${tag}).`,
    reviewText_ru: `Большое спасибо команде KMB за организацию поездки (${tag}).`,
    reviewText_en: `Thank you KMB team for organizing my medical trip in Korea (${tag}).`,
    reviewText_ko: `KMB 팀의 친절한 안내에 감사드립니다 (${tag}).`,
    ...overrides,
  };
}

export function makeClinicFixture(tag: string, overrides: Record<string, unknown> = {}) {
  return {
    name: `E2E Seoul Hospital ${tag}`,
    logo: '/images/og-default.png',
    websiteUrl: 'https://example.org',
    directionSlugs: JSON.stringify(['orthopedics']),
    sortOrder: 99,
    isActive: true,
    city_uz: 'Seul',
    city_ru: 'Сеул',
    city_en: 'Seoul',
    city_ko: '서울',
    desc_uz: `JCI akkreditatsiyadan o'tgan hamkor shifoxona (${tag}).`,
    desc_ru: `Аккредитованная клиника-партнер (${tag}).`,
    desc_en: `JCI accredited partner hospital (${tag}).`,
    desc_ko: `JCI 인증 파트너 병원 (${tag}).`,
    ...overrides,
  };
}

export function makeTeamMemberFixture(tag: string, overrides: Record<string, unknown> = {}) {
  return {
    photo: '/images/og-default.png',
    sortOrder: 99,
    isActive: true,
    name_uz: `E2E Mutaxassis ${tag}`,
    name_ru: `E2E Специалист ${tag}`,
    name_en: `E2E Specialist ${tag}`,
    name_ko: `E2E 코디네이터 ${tag}`,
    position_uz: 'Tibbiy koordinator',
    position_ru: 'Медицинский координатор',
    position_en: 'Medical Coordinator',
    position_ko: '의료 코디네이터',
    bio_uz: `Koreyada 5 yillik tajriba (${tag}).`,
    bio_ru: `5 лет опыта в Корее (${tag}).`,
    bio_en: `5 years experience in Korea (${tag}).`,
    bio_ko: `한국 의료 통역 5년 경력 (${tag}).`,
    ...overrides,
  };
}
