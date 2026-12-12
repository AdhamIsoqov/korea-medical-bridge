# ANTIGRAVITY TO‘LIQ PRODUCTION-LEVEL AUDIT HISOBOTI
## K-Travel Agency | Korea Medical Bridge (KMB)

- **Audit sanasi:** 2026-12-03
- **Audit obyekti:** `d:/Web-site/src` (Next.js 15 App Router tibbiy turizm platformasi + Admin CMS)
- **Audit turi:** To‘liq read-only kod bazasi, xavfsizlik, mantiqiy xatolar, samaradorlik (Performance), SEO, arxitektura va production tayyorlik auditi
- **Cheklovlar:** Mavjud manba kod fayllari, kutubxonalar, ma’lumotlar bazasi va `.env` konfiguratsiyasi o‘zgartirilmadi.

---

## 1. Executive Summary

**K-Travel Agency | Korea Medical Bridge (KMB)** platformasi Next.js 15 (App Router), React 19, TypeScript, `next-intl` (4 til: `uz`, `ru`, `en`, `ko`), Prisma ORM (lokalda SQLite, production uchun alohida PostgreSQL sxemasi), Tailwind CSS v4 va TipTap asosida yaxlit va funktsional jihatdan TZ (2-variant) doirasiga mos qurilgan. Read-only avtomatik tekshiruvlarda `tsc --noEmit` (TypeScript), `next lint` (ESLint) va `tests/unit/m1.test.ts` (18 ta unit va seed testi) xatosiz o‘tgani tasdiqlandi.

Shunga qaramay, loyihani **production muhitiga chiqarishdan oldin zudlik bilan bartaraf etilishi shart bo‘lgan bir nechta P0/P1 darajadagi kritik xavf va nosozliklar** aniqlandi:

1. **Xavfsizlikdagi eng kritik muammolar (`P0`/`P1`):**
   - `getClientIp()` funksiyasi (`src/lib/rate-limit.ts:67-76`) `X-Forwarded-For` va `X-Real-IP` headerlariga hech qanday ishonchli proksi tekshiruvisiz to‘liq ishonadi. Natijada tajovuzkor har bir so‘rovda header qiymatini o‘zgartirib **admin login brute-force blokirovkasini (5 urinish)** hamda **ariza yuborish rate-limitini (3 so‘rov / 5 daq)** to‘liq aylanib o‘ta oladi va soxta so‘rovlar bilan **global soatlik limitni (100/soat)** tugatib, barcha haqiqiy bemorlarning ariza yuborishini to‘xtatib qo‘yishi (**DoS**) mumkin (`SEC-01`).
   - `verifyTurnstile()` (`src/lib/turnstile.ts`) va `sendTelegramMessage()` (`src/lib/telegram.ts`) production muhitida ham kalitlar bo‘sh qolsa yoki `'mock'` bo‘lsa **fail-open mock rejimida** ishlaydi (`SEC-02`).
   - Rate-limit va login lockout faqat jarayon xotirasidagi (`globalThis` `Map`) cheklanmagan saqlashga tayanadi (`SEC-03`), bu esa Vercel/serverless yoki multi-worker muhitida ishlamaydi hamda xotira to‘lishiga olib kelishi mumkin.
   - Barcha HTML sahifa va API javoblarida HTTP Security Headerlar (`CSP`, `X-Frame-Options`, `HSTS`, `Referrer-Policy`) mavjud emas (`SEC-05`), JWT tokenlarni server tomonda bekor qilish (revocation) mexanizmi yo‘q (`SEC-04`), va yuklangan PDF fayllar `/uploads/[filename]` orqali inline (`sandbox` CSP siz) uzatiladi (`SEC-06`).
   - `npm audit` natijasida **13 ta dependency zaifligi** (3 critical, 6 high, 4 moderate) qayd etildi; shundan runtime ga ta’sir qiluvchi `zod` (`GHSA-mrhx-c7xc-m3w5`, High) va `next` transitive `postcss` zaifliklari mavjud (`SEC-10`).

2. **Foydalanuvchiga bevosita ta’sir qiluvchi kritik buglar (`P0`/`P1`):**
   - `sanitizePlainText()` (`src/lib/sanitize.ts:113-116`) `sanitize-html` orqali `&`, `<`, `>` belgilarini `&amp;`, `&lt;` HTML entitylariga aylantirib **bazaga yozadi**, React esa ularni qayta escape qilgani sabab ekranda `&amp;` ko‘rinib qoladi; shuningdek maqola matnidan excerpt olishda `<p>Bir</p><p>Ikki</p>` → `"BirIkki"` ko‘rinishida so‘zlarni yopishtirib yuboradi (`BUG-01`).
   - Admin panelda PDF sertifikat yuklashga ruxsat berilgan (`src/app/admin/settings/page.tsx:344`), lekin ommaviy `CertificateGallery` (`<Image>`) va `ImageLightbox` (`<img>`) PDF ni rasm sifatida ochishga urinib sinib qoladi (`BUG-02`).
   - `next.config.ts:13-16` faqat `img.youtube.com` va `i.ytimg.com` domenlariga ruxsat beradi; validatorlar esa istalgan `https://` rasm URL ini qabul qiladi — tashqi rasm URL kiritilsa, ommaviy sahifa **HTTP 500** bilan qulaydi (`BUG-03`).
   - `/admin/leads` sahifasida sahifalash (pagination) UI mavjud emas; bazadagi 37 ta arizadan faqat oxirgi 25 tasi ko‘rinadi, qolgan 12 tasi filtrlarsiz ko‘rinmaydi (`BUG-07`).

3. **Production Stability va Performance bo‘shliqlari (`P0`/`P1`):**
   - Lokal diskka (`public/uploads`) fayl saqlash Vercel/serverless muhitida `EROFS` yoki fayllar yo‘qolishiga olib keladi (`STAB-01`).
   - `src/prisma/migrations/` papkasi yo‘q va `npm run build` default SQLite `schema.prisma` ni ishlatadi — PostgreSQL production deployda `deployment_guide.md` bo‘yicha `prisma migrate deploy` ishlamaydi (`STAB-02`).
   - Barcha ommaviy sahifalar `force-dynamic` va `RootLayout` dagi `headers()` sabab keshsiz/ISRsiz har so‘rovda qayta SSR qilinadi va `getSiteSettingsSafe()` har sahifada 2 marta DB so‘rovi yuboradi (`PERF-01`).
   - `POST /api/leads` Telegram API javobini sinxron kutadi (qayta urinishlar bilan ~9.45 soniyagacha bloklashi mumkin, `PERF-02`).

### Topilmalar Statistikasi

| Kategoriya | CRITICAL | HIGH | MEDIUM | LOW | UNVERIFIED (Info) | Jami |
|---|---:|---:|---:|---:|---:|---:|
| Security (`SEC-*`) | 1 | 5 | 4 | 0 | 0 | **10** |
| Bugs (`BUG-*`) | 0 | 3 | 4 | 2 | 0 | **9** |
| Performance (`PERF-*`) | 0 | 1 | 4 | 1 | 1 | **7** |
| SEO (`SEO-*`) | 0 | 1 | 3 | 1 | 1 | **6** |
| Architecture (`ARCH-*`) | 0 | 1 | 2 | 0 | 0 | **3** |
| Stability (`STAB-*`) | 1 | 2 | 2 | 0 | 1 | **6** |
| **Jami** | **2** | **13** | **19** | **4** | **3** | **41** |

*(Eslatma: `UNVERIFIED` bandlar jonli server/domen va tashqi kalitlar mavjud emasligi sababli o‘lchanmagan metrikalardir — hech qanday raqam taxmin qilinmadi.)*

---

## 2. Loyihaning Texnik Arxitekturasi

### 2.1. Texnologik Stek (`src/package.json` asosida)
- **Framework va Runtime:** Next.js `^15.5.29` (App Router), React `^19.1.0`, TypeScript `~5.9.3` (`strict: true`).
- **Styling:** Tailwind CSS `^4.3.5` (`@tailwindcss/postcss`), `@tailwindcss/typography` `^0.5.20`, `lucide-react` `^1.80.0`.
- **Ko‘p tillilik (i18n):** `next-intl` `^4.16.2` (`uz`, `ru`, `en`, `ko`; `localePrefix: 'always'`; cookie `NEXT_LOCALE`).
- **Ma’lumotlar bazasi va ORM:** Prisma `^6.19.3` (`@prisma/client`), lokalda SQLite (`prisma/schema.prisma` → `prisma/dev.db`), production uchun PostgreSQL sxemasi (`prisma/schema.postgres.prisma`).
- **Autentifikatsiya va Xavfsizlik:** `jose` `^6.2.18` (`HS256` JWT cookie `kmb_admin_session`), `bcryptjs` `^3.0.3`, `zod` `^3.25.76`, `sanitize-html` `^2.18.2`, Cloudflare Turnstile + Honeypot.
- **Media va Rich Text:** `sharp` `^0.35.5` (rasmlarni 1920px gacha resize va WebP konvertatsiya), TipTap `^3.35.0` (StarterKit, Image, Table, YouTube).
- **Test vositalari:** Vitest `^3.2.7` (`tests/unit/`), Playwright `^1.65.1` (`tests/e2e/`).

### 2.2. Ma’lumotlar Bazasi Sxemasi
`prisma/schema.prisma` va `prisma/schema.postgres.prisma` 9 ta mustaqil modeldan iborat (relatsion foreign-key aloqalari yo‘q, bog‘lanishlar `slug` string va JSON massivlar orqali amalga oshiriladi):
- `Direction` (`slug` unique, `@@index([isActive, sortOrder])`, `docsList_*` va `faqs` JSON stringlar)
- `Tariff` (`@@index([isActive, sortOrder])`, `included_*` va `excluded_*` JSON stringlar)
- `Article` (`slug` unique, `@@index([isPublished, publishedAt(sort: Desc)])`, `@@index([category])`)
- `Review` (`@@index([isPublished, directionSlug])`, `@@index([reviewDate(sort: Desc)])`, `resultImages` JSON string)
- `Clinic` (`@@index([isActive, sortOrder])`, `directionSlugs` JSON string)
- `TeamMember` (`@@index([isActive, sortOrder])`)
- `Lead` (`@@index([createdAt(sort: Desc)])`, `@@index([isRead])`, `@@index([type])`)
- `SiteSetting` (`key` unique, key-value JSON/HTML/text)
- `AdminUser` (`email` unique)

### 2.3. Asosiy Foydalanuvchi va Ma’lumot Oqimlari
```text
[Brauzer (UZ/RU/EN/KO)]
   │
   ├──► src/middleware.ts
   │       ├── /admin*  ──► JWT cookie tekshiruvi (verifySessionEdge) ──► /admin/login yoki Next()
   │       └── Ommaviy  ──► next-intl routing (/uz, /ru, /en, /ko)
   │
   ├──► Ommaviy SSR Sahifalar (src/app/[lang]/**)
   │       └── force-dynamic + Prisma querylar + getSiteSettingsSafe()
   │
   ├──► Ariza Oqimi: LeadForm / B2BPartnerForm ──► POST /api/leads
   │       └── Honeypot ─► Rate Limit ─► Zod ─► Turnstile ─► Prisma Lead ─► await Telegram API
   │
   └──► Admin CMS: /admin/* ──► /api/admin/** & /api/upload
           └── guardAdminMutation (JWT + verifyCsrfOrigin) ─► Zod ─► sanitizePlainText/Html ─► Prisma / local public/uploads
```

### 2.4. Ishga Tushirish va Read-Only Tekshiruv Natijalari
- `npm --prefix src run typecheck` (`tsc --noEmit`): **0 xato (Exit 0)**.
- `npm --prefix src run lint` (`next lint`): **0 xato va 0 ogohlantirish (Exit 0)** *(lekin `next lint` Next.js 16 da olib tashlanishi haqida deprecation eslatmasi chiqdi)*.
- `vitest run tests/unit/m1.test.ts`: **18/18 test muvaffaqiyatli o‘tdi** (read-only unit + seed tekshiruvlari).
- `src/.env` (read-only tekshiruv): Gitda kuzatilmaydi (`.gitignore` da bor, `git ls-files` tasdiqladi), ammo hozirda `AUTH_SECRET` dev-default qiymatda, `ADMIN_DEFAULT_PASSWORD` default parolda, `TELEGRAM_MODE="mock"` va Turnstile kalitlari bo‘sh.
- `src/prisma/dev.db`: 208,896 bayt; jami 37 ta `Lead` yozuvi va `src/public/uploads/` ichida 12 ta fayl (E2E testlardan qolgan artefaktlar) mavjud.

---

## 3. Tekshirilgan Modullar

Audit davomida quyidagi barcha modullar to‘liq o‘qildi va tahlil qilindi:

| Modul / Papka | Tekshirilgan fayllar soni | Qamrov |
|---|---:|---|
| Konfiguratsiya & Root | 8 | `package.json`, `next.config.ts`, `middleware.ts`, `tsconfig.json`, `eslint.config.mjs`, `vitest.config.ts`, `.env.example`, `.gitignore` |
| Prisma & Seed | 3 | `schema.prisma`, `schema.postgres.prisma`, `seed.ts` |
| Core Kutubxona (`src/lib/`) | 16 | `auth.ts`, `session-edge.ts`, `rate-limit.ts`, `turnstile.ts`, `telegram.ts`, `upload.ts`, `sanitize.ts`, `validators.ts`, `admin-validators.ts`, `api-utils.ts`, `serializers.ts`, `site-settings.ts`, `dashboard.ts`, `seo.ts`, `i18n-helpers.ts`, `prisma.ts` |
| i18n & Tarjimalar | 6 | `i18n/routing.ts`, `i18n/request.ts`, `messages/{uz,ru,en,ko}.json` (332 tadan leaf kalit pariteti) |
| App Router Root & SEO | 5 | `app/layout.tsx`, `app/not-found.tsx`, `app/robots.ts`, `app/sitemap.ts`, `app/globals.css` |
| API & Upload Endpointlar | 19 | `/api/health`, `/api/leads`, `/api/upload`, `/uploads/[filename]`, `/api/admin/auth/{login,logout}`, `/api/admin/{dashboard,settings,leads,leads/[id]/read,directions,directions/[id],tariffs,tariffs/[id],library,library/[id],reviews,reviews/[id],clinics,clinics/[id],team,team/[id]}` |
| Ommaviy Sahifalar (`[lang]`) | 13 | `layout.tsx`, `page.tsx`, `error.tsx`, `not-found.tsx`, `[...rest]/page.tsx`, `directions`, `directions/[slug]`, `tariffs`, `library`, `library/[slug]`, `reviews`, `about`, `partners`, `contact`, `privacy` |
| Admin UI (`src/app/admin/`) | 11 | `layout.tsx`, `page.tsx`, `login`, `leads`, `directions`, `tariffs`, `library`, `reviews`, `clinics`, `team`, `settings` |
| Komponentlar (`src/components/`) | 26 | Barcha `admin/*`, `forms/*`, `layout/*`, `public/*`, `seo/JsonLd.tsx` |
| Testlar, Skript & Hujjatlar | 9+ | `scripts/generate-assets.mjs`, `tests/unit/{m1,m2}.test.ts`, `tests/e2e/playwright.config.ts`, `tier1-leads-seo.spec.ts`, `tier2-security-lockouts.spec.ts`, `helpers/assertions.ts`, `TZ_KMB_K-Travel_Agency.md`, `src/docs/{deployment_guide,system_architecture,tz/*}.md` |

---

## 4. Critical Security Findings (Darhol Chora Ko‘rish Talab Etiladiganlar)

Quyidagi xavfsizlik zaifliklari production tizimni bevosita hujumga ochiq qiladi va deploydan oldin **P0/P1** tartibida tuzatilishi shart:

1. **`SEC-01` (CRITICAL — P0):** `getClientIp()` (`src/lib/rate-limit.ts:67-76`) `X-Forwarded-For` headeriga so‘zsiz ishonadi → Admin login brute-force lockout (`5 urinish`) va Lead rate-limit (`3/5 daq`) to‘liq aylanib o‘tiladi hamda global soatlik limit (`100/soat`) 100 ta soxta so‘rov bilan to‘silib, barcha foydalanuvchilar uchun ariza topshirish to‘xtatiladi (**DoS**).
2. **`SEC-02` (HIGH — P0):** `verifyTurnstile()` (`src/lib/turnstile.ts:15-80`) va `sendTelegramMessage()` (`src/lib/telegram.ts:145-165`) env kalitlari bo‘sh bo‘lsa `NODE_ENV === 'production'` da ham jim holda **fail-open mock** rejimida ishlaydi (`telegramSent: true` deb yozadi, lekin Telegramga xabar yubormaydi).
3. **`SEC-03` (HIGH — P0):** In-memory `Map` (`__kmbRateLimitStore`, `__kmbLoginAttempts`) serverless/multi-worker muhitda ishlamaydi va cheksiz kalit yig‘ilib **OOM Memory Exhaustion** ga olib keladi.
4. **`SEC-04` (HIGH — P1):** Admin JWT sessiyasi (`7 kun`) server tomonda bekor qilinmaydi (logout faqat cookie o‘chiradi, token revocation va parol almashtirish mexanizmi yo‘q).
5. **`SEC-05` (HIGH — P1):** Sahifa va API larda `CSP`, `X-Frame-Options`, `HSTS`, `Referrer-Policy` security headerlari mavjud emas (Clickjacking va defense-in-depth himoyasi yo‘q).
6. **`SEC-06` (HIGH — P1):** `/uploads/[filename]` (`src/app/uploads/[filename]/route.ts:24-33`) PDF fayllarni `Content-Disposition: attachment` yoki `sandbox` CSP siz `inline` uzatadi; `extractSafeGoogleMapsEmbed` (`src/lib/api-utils.ts:84-111`) esa `<iframe src>` ga istalgan `https://` domenni kiritishga ruxsat beradi.
7. **`SEC-10` (HIGH — P1):** `npm audit` da 13 ta zaiflik aniqlandi, jumladan runtime `zod` (`GHSA-mrhx-c7xc-m3w5`, High memory DoS) va `next` transitive `postcss` (`High`).

---

## 5. Security Audit

### `SEC-01` — IP Spoofing orqali Brute-Force Lockout va Lead Rate-Limitni Aylanib O‘tish + Global DoS
- **ID:** `SEC-01`
- **Muammo nomi:** `X-Forwarded-For` headerini tekshirmasdan qabul qilish orqali Login Lockout va Rate-Limitni chetlab o‘tish
- **Severity:** CRITICAL
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/lib/rate-limit.ts`, `src/lib/auth.ts`, `src/app/api/admin/auth/login/route.ts`, `src/app/api/leads/route.ts`
- **Qator raqami:** `rate-limit.ts:67-76,78-108`, `auth.ts:84-121`, `login/route.ts:43-61,70`, `leads/route.ts:42-60`
- **Muammo tavsifi:** `getClientIp(req)` so‘rovdagi `x-forwarded-for` headerining eng birinchi qiymatini (`xff.split(',')[0]`) yoki `x-real-ip` ni hech qanday ishonchli proksi (trusted proxy) tekshiruvisiz haqiqiy IP deb oladi. Bundan tashqari, `checkLoginLockout(email, ip)` faqat `${ip}:${email}` va `ip:${ip}` kalitlari bo‘yicha bloklaydi (faqat `email` bo‘yicha global hisoblagich yo‘q), `POST /api/leads` esa `checkLeadRateLimit` ni Zod validatsiyasi va Turnstile tekshiruvidan **oldin** chaqiradi.
- **Texnik sabab:** Hujumchi har bir HTTP so‘rovda tasodifiy `X-Forwarded-For: 10.x.y.z` headerini yuboradi. Agar server to‘g‘ridan-to‘g‘ri ochiq bo‘lsa yoki proksi chapdan o‘ngga append qilsa, `xff.split(',')[0]` doim hujumchi yuborgan soxta IP bo‘ladi.
- **Foydalanuvchiga ta'siri:** Hujumchi `/api/leads` ga 100 ta soxta/noto‘g‘ri JSON bilan tasodifiy `X-Forwarded-For` yuborib `lead:global` (100/soat) limitini to‘ldirib qo‘ysa, 1 soat davomida birorta haqiqiy bemor ariza yubora olmaydi (`429`). Shuningdek, 3 marta maydonda xato qilgan haqiqiy bemor ham validatsiyadan oldin rate-limit sarflanishi sabab 5 daqiqaga bloklanadi.
- **Xavfsizlik yoki biznes xavfi:** Admin panel parolini cheksiz brute-force qilish imkoniyati va saytning asosiy daromad kanali (bemor arizalari) ni to‘liq to‘xtatib qo‘yish (Denial of Service).
- **Tavsiya etilgan yechim:**
  1. Ishonchli proksi/platforma headerini (`req.ip`, Vercel’da `x-vercel-forwarded-for`, Cloudflare’da `cf-connecting-ip`, yoki Nginx’da `proxy_set_header X-Real-IP $remote_addr;` bilan oxirgi ishonchli hop) qat’iy sozlash; `x-forwarded-for` ning birinchi elementiga ishonmaslik.
  2. `auth.ts` da `${ip}:${email}` ga qo‘shimcha ravishda **faqat `email` bo‘yicha** ham lockout/exponential backoff joriy etish.
  3. `/api/leads` da avval Zod validatsiyasi va Turnstile tekshiruvini bajarib, so‘ngra `lead:global` limitini oshirish (IP limitini esa juda yuqori burst bilan boshida, haqiqiy ariza limitini esa validatsiyadan keyin hisoblash).
- **Kerakli o'zgarishlar:** `src/lib/rate-limit.ts`, `src/lib/auth.ts`, `src/app/api/leads/route.ts` hamda E2E test muhitida test headerlari faqat `NODE_ENV !== 'production'` yoki maxsus test flag bilan ruxsat etilishi kerak.
- **Tuzatish murakkabligi:** O‘rta (1–2 kun)
- **Tuzatishdan keyingi test:** Production rejimda har xil `X-Forwarded-For` qiymatlari bilan 6 marta noto‘g‘ri login va 4 marta noto‘g‘ri/to‘g‘ri lead yuborib ko‘rish — blokirovka aylanib o‘tilmasligini tasdiqlash.
- **Kutiladigan natija:** Brute-force va global DoS yopiladi; typo qilgan oddiy bemorlar nohaq 429 ga tushmaydi.

```ts
// Xavfsiz namunaviy yondashuv (src/lib/rate-limit.ts uchun):
export function getTrustedClientIp(req: Request): string {
  // 1. Cloudflare / Vercel tomonidan o'rnatiladigan va client spoofingdan himoyalangan headerlar
  const cfIp = req.headers.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;
  const vercelIp = req.headers.get('x-vercel-forwarded-for')?.split(',').pop()?.trim();
  if (vercelIp) return vercelIp;

  // 2. Faqat ishonchli reverse proxy (Nginx X-Real-IP $remote_addr) sozlanganda
  if (process.env.TRUST_PROXY === 'true') {
    const realIp = req.headers.get('x-real-ip')?.trim();
    if (realIp) return realIp;
  }
  return '127.0.0.1';
}
```

---

### `SEC-02` — Production da Turnstile va Telegram Himoyasining Fail-Open Mock Rejimiga Tushib Qolishi
- **ID:** `SEC-02`
- **Muammo nomi:** Kalitlar sozlanmaganda Turnstile va Telegram API ning production da ham sukut bilan `mock` qilinishi
- **Severity:** HIGH
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/lib/turnstile.ts`, `src/lib/telegram.ts`, `src/components/forms/TurnstileWidget.tsx`, `src/components/forms/LeadForm.tsx`, `src/components/public/B2BPartnerForm.tsx`
- **Qator raqami:** `turnstile.ts:15-18,68-80`, `telegram.ts:145-165,232-237`, `TurnstileWidget.tsx:28-35`, `LeadForm.tsx:161-165`, `B2BPartnerForm.tsx:99-103`
- **Muammo tavsifi:** `TURNSTILE_SECRET_KEY` bo‘sh yoki `'mock'` bo‘lsa `verifyTurnstile` `{ ok: true, mocked: true }` qaytaradi (`NODE_ENV === 'production'` tekshirilmaydi). `TELEGRAM_BOT_TOKEN`/`TELEGRAM_CHAT_ID` bo‘sh yoki `TELEGRAM_MODE="mock"` bo‘lsa, `sendLeadTelegramNotification` arizani `telegramSent: true` deb belgilaydi, garchi Telegramga hech narsa ketmagan bo‘lsa ham.
- **Texnik sabab:** Development/test uchun qulaylik yaratish maqsadida yozilgan mock shartida `process.env.NODE_ENV === 'production'` cheklovi qo‘yilmagan.
- **Foydalanuvchiga ta'siri:** Bemor ariza topshiradi va muvaffaqiyatli xabarni ko‘radi, lekin KMB menejerlarning Telegram guruhiga ariza umuman bormaydi; bemorga hech kim aloqaga chiqmaydi.
- **Xavfsizlik yoki biznes xavfi:** CAPTCHA/bot himoyasining to‘liq o‘chib qolishi (spam flood) hamda real mijoz arizalarining biznes uchun yo‘qotilishi (`telegramSent=true` yolg‘on flag sabab admin ham payqamaydi).
- **Tavsiya etilgan yechim:** `NODE_ENV === 'production'` (va test flag yo‘qligida) bo‘lganda `TURNSTILE_SECRET_KEY` va `NEXT_PUBLIC_TURNSTILE_SITE_KEY` majburiy bo‘lsin (bo‘sh bo‘lsa server fail-closed `503`/`422` qaytarsin), `TELEGRAM_MODE=mock` esa production da taqiqlansin yoki kamida `telegramSent: !result.mocked` yozilsin va `console.error` bilan ogohlantirilsin.
- **Kerakli o'zgarishlar:** `turnstile.ts`, `telegram.ts` va startup env tekshiruv moduli qo‘shish.
- **Tuzatish murakkabligi:** Past (0.5 kun)
- **Tuzatishdan keyingi test:** `NODE_ENV=production` da kalitlarsiz `/api/leads` chaqirilganda Turnstile mock qabul qilinmasligini va `telegramSent` yolg‘ondan `true` bo‘lmasligini tekshirish.
- **Kutiladigan natija:** Noto‘g‘ri `.env` bilan productionga chiqishda arizalar yo‘qolishi va bot himoyasi o‘chishining oldi olinadi.

---

### `SEC-03` — In-Memory Rate Limiter & Lockout Multi-Instance da Ishlamasligi va Memory Exhaustion (OOM)
- **ID:** `SEC-03`
- **Muammo nomi:** `globalThis` `Map`/Massivlarining tozalanmasligi va serverless muhitda bo‘linishi
- **Severity:** HIGH
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/lib/rate-limit.ts`, `src/lib/auth.ts`, `src/lib/telegram.ts`
- **Qator raqami:** `rate-limit.ts:18-51`, `auth.ts:23-82`, `telegram.ts:33-50,152-156`
- **Muammo tavsifi:** `__kmbRateLimitStore` va `__kmbLoginAttempts` xaritada eskirgan yozuvlarni fon rejimida tozalamaydi (`peekRateLimit` hatto bo‘sh massiv `[]` ni `store.set(key, [])` qilib saqlab qo‘yadi). `__kmbMockTelegramMessages` esa cheksiz `push()` qiladi.
- **Texnik sabab:** TTL eviction/LRU/max-size cheklovi yo‘q; shuningdek Vercel/multi-instance muhitida har bir lambda/worker alohida xotiraga ega.
- **Foydalanuvchiga ta'siri:** Xotira to‘lib Node.js jarayoni qulab tushsa, sayt barcha foydalanuvchilar uchun 502/503 beradi.
- **Xavfsizlik yoki biznes xavfi:** DoS (Out-Of-Memory crash) va distributed brute-force / spam.
- **Tavsiya etilgan yechim:** Production uchun Redis (masalan Upstash Redis) yoki PostgreSQL asosidagi rate-limit/lockout saqlagichdan foydalanish; in-memory fallbackda esa maksimal kalitlar soni (`MAX_KEYS = 10_000`) va davriy/lazy TTL eviction joriy qilish, `active.length === 0` bo‘lsa `store.delete(key)` chaqirish.
- **Kerakli o'zgarishlar:** `rate-limit.ts`, `auth.ts`, `telegram.ts` (mock store max length bilan cheklanadi).
- **Tuzatish murakkabligi:** O‘rta (1–2 kun, Redis ulansa)
- **Tuzatishdan keyingi test:** 20,000 ta noyob IP bilan stress-testda `Map.size` chegaradan oshmasligini va restart/workerlararo limit saqlanishini tekshirish.
- **Kutiladigan natija:** Barqaror xotira sarfi va klaster/serverless muhitda haqiqiy rate-limit.

---

### `SEC-04` — JWT Sessiyalarini Server Tomonda Bekor Qilish (Revocation) Yo‘qligi
- **ID:** `SEC-04`
- **Muammo nomi:** 7 kunlik stateless JWT tokenning logoutdan keyin ham yaroqli qolishi
- **Severity:** HIGH
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/lib/session-edge.ts`, `src/lib/auth.ts`, `src/app/api/admin/auth/logout/route.ts`
- **Qator raqami:** `session-edge.ts:27-74`, `auth.ts:16,154-172`, `logout/route.ts:6-17`
- **Muammo tavsifi:** `signSessionEdge` 7 kunlik (`604800s`) `HS256` JWT chiqaradi; token ichida `jti` yoki `tokenVersion` yo‘q. `POST /api/admin/auth/logout` faqat brauzerdagi `kmb_admin_session` cookie ni o‘chiradi, lekin eski cookie/JWT nusxasi serverda hech qanday blacklist yoki sessiya jadvaliga solishtirilmaydi. Shuningdek, admin panelda parolni o‘zgartirish funksiyasi mavjud emas.
- **Texnik sabab:** Edge middleware (`src/middleware.ts:14`) DB ga kirmasdan faqat JWT imzosini tekshiradi.
- **Foydalanuvchiga ta'siri:** Admin boshqa kompyuterda "Chiqish" tugmasini bossa ham, agar token nusxalangan bo‘lsa, hujumchi 7 kungacha admin panelga kira oladi.
- **Xavfsizlik yoki biznes xavfi:** Session hijacking oqibatlarini to‘xtatish imkonsizligi, CMS kontentini o‘zgartirish va barcha bemor arizalarini (PII: ism, telefon, kasallik xabarlari) 7 kun davomida o‘qish xavfi.
- **Tavsiya etilgan yechim:** Sessiya muddatini qisqartirish (masalan, 8–24 soat), DB/Redis da `AdminSession` (yoki `AdminUser.tokenVersion`) saqlab API route va `AdminRootLayout` da `tokenVersion`/`jti` ni tekshirish, logoutda barcha/joriy sessiyani bekor qilish va admin parolni o‘zgartirish sahifasi qo‘shish.
- **Kerakli o'zgarishlar:** `prisma/schema*.prisma`, `session-edge.ts`, `auth.ts`, `login/route.ts`, `logout/route.ts`.
- **Tuzatish murakkabligi:** O‘rta (1–2 kun)
- **Tuzatishdan keyingi test:** Login qilib cookie ni nusxalab olish, logout qilish va eski cookie bilan `/api/admin/leads` ga so‘rov yuborganda `401 Unauthorized` qaytishini tekshirish.
- **Kutiladigan natija:** Logout va parol almashtirishdan so‘ng barcha eski sessiyalar zudlik bilan kuchini yo‘qotadi.

---

### `SEC-05` — Sahifalar va API larda HTTP Security Headerlari (`CSP`, `X-Frame-Options`, `HSTS`) Yo‘qligi
- **ID:** `SEC-05`
- **Muammo nomi:** Global Security Headerlar (CSP, Clickjacking, HSTS, Referrer-Policy) konfiguratsiya qilinmagan
- **Severity:** HIGH
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/next.config.ts`, `src/middleware.ts`
- **Qator raqami:** `next.config.ts:6-18`, `middleware.ts:9-36`
- **Muammo tavsifi:** `next.config.ts` faqat `images.contentSecurityPolicy` ni belgilaydi (`/_next/image` uchun), `/uploads/[filename]/route.ts:31` esa faqat `X-Content-Type-Options: nosniff` qo‘shadi. Barcha HTML sahifalar (`/uz`, `/admin/*`) va API javoblarida `X-Frame-Options` (yoki `frame-ancestors`), `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy` va sahifa darajasidagi `Content-Security-Policy` yo‘q.
- **Texnik sabab:** `next.config.ts` da `async headers()` funksiyasi ham, `middleware.ts` da response header qo‘shish qatlami ham yozilmagan.
- **Foydalanuvchiga ta'siri:** Sayt va admin panel begona saytlar ichida `<iframe>` orqali ko‘rsatilishi (Clickjacking) mumkin.
- **Xavfsizlik yoki biznes xavfi:** Admin panelni yashirin `<iframe>` ga olib administrator harakatlarini o‘g‘irlash (UI redressing) va XSS yuzaga kelganda ikkilamchi himoya qatlami yo‘qligi.
- **Tavsiya etilgan yechim:** `next.config.ts` ga `headers()` qo‘shib barcha routelar uchun `X-Frame-Options: DENY` (yoki `SAMEORIGIN`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, production HTTPS uchun `Strict-Transport-Security` hamda Turnstile/YouTube-nocookie/Google Maps domenlariga ruxsat beruvchi `Content-Security-Policy` belgilash (`/admin/*` uchun `frame-ancestors 'none'`).
- **Kerakli o'zgarishlar:** `src/next.config.ts` (yoki `src/middleware.ts`).
- **Tuzatish murakkabligi:** Past (0.5 kun)
- **Tuzatishdan keyingi test:** `curl -I` yoki Playwright orqali `/uz`, `/admin/login`, `/api/health` javob headerlarini tekshirish.
- **Kutiladigan natija:** Clickjacking, MIME-sniffing va skript injeksiyasiga qarshi brauzer darajasida kuchli himoya.

---

### `SEC-06` — Yuklangan PDF Fayllarni Inline Uzatish, `<iframe>` Embed Cheklovining Zaifligi va Tashqi Link Sanitarizatsiyasi
- **ID:** `SEC-06`
- **Muammo nomi:** PDF fayllar `sandbox` CSP siz uzatilishi hamda `google_maps_embed` ga istalgan `https://` URL ruxsat etilishi
- **Severity:** HIGH
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/app/uploads/[filename]/route.ts`, `src/lib/api-utils.ts`, `src/app/[lang]/contact/page.tsx`, `src/lib/validators.ts`, `src/next.config.ts`
- **Qator raqami:** `uploads/[filename]/route.ts:24-33`, `api-utils.ts:84-111`, `contact/page.tsx:59-62,208`, `validators.ts:11-22`, `next.config.ts:11-12`
- **Muammo tavsifi:**
  1. `/uploads/[filename]` `.pdf` fayllarni `Content-Type: application/pdf` bilan uzatadi, ammo `Content-Disposition: attachment` yoki `Content-Security-Policy: sandbox; default-src 'none'` qo‘ymaydi.
  2. `extractSafeGoogleMapsEmbed()` (`api-utils.ts:84-111`) va `contact/page.tsx:60` faqat `parsed.protocol === 'https:'` ekanini tekshiradi — Google Maps domenini (`maps.google.com`, `www.google.com/maps/embed`) tekshirmaydi, shuning uchun istalgan `https://` sahifa `/contact` dagi `<iframe>` ga joylanishi mumkin.
  3. `isSafeUrlOrPath()` (`validators.ts:11-22`) faqat `javascript:`, `data:`, `vbscript:` ni `.trim().toLowerCase()` bilan tekshiradi (ichki `\t`/`\n` yoki `//evil.com` o‘tib ketadi), va `contact/page.tsx:173-236`, `Footer.tsx:133-155`, `FloatingWidget.tsx:48-75` `settings.telegram_url` kabilarni `toSafeExternalHref()` (mavjud lekin ishlatilmayotgan funksiya!) orqali o‘tkazmasdan to‘g‘ridan-to‘g‘ri `<a href>` ga beradi.
- **Texnik sabab:** Fayl uzatishda `sandbox` CSP unutilgan; Google Maps host allowlist qo‘yilmagan; `toSafeExternalHref` yaratilgan bo‘lsa-da komponentlarga ulanmagan.
- **Foydalanuvchiga ta'siri:** Zararli PDF ochilganda brauzer konteynerida faol skript ishlashi yoki `contact` sahifasida begona `iframe` yuklanishi xavfi.
- **Xavfsizlik yoki biznes xavfi:** Stored XSS / Phishing iframe injeksiyasi (agar admin akkaunti buzilsa yoki DBga noto‘g‘ri qiymat tushsa).
- **Tavsiya etilgan yechim:**
  - `/uploads/[filename]/route.ts` da PDF uchun `Content-Security-Policy: sandbox; default-src 'none'` va `Content-Disposition: inline; filename="..."` (yoki `attachment`) qo‘shish.
  - `extractSafeGoogleMapsEmbed` da hostname ni `['www.google.com', 'maps.google.com']` va pathname `/maps` bilan cheklash.
  - `isSafeUrlOrPath` ni `new URL(...)` allowlist (`http:`, `https:` yoki xavfsiz `/...` relative path, `//` va control belgilarsiz) ga o‘tkazish va barcha tashqi linklarda `toSafeExternalHref()` ni qo‘llash.
- **Kerakli o'zgarishlar:** `src/app/uploads/[filename]/route.ts`, `src/lib/api-utils.ts`, `src/lib/validators.ts`, `src/app/[lang]/contact/page.tsx`, `src/components/layout/{Footer,FloatingWidget}.tsx`.
- **Tuzatish murakkabligi:** Past (0.5 kun)
- **Tuzatishdan keyingi test:** `https://evil.com` ni `google_maps_embed` ga yuborish (rad etilishi kerak) va `.pdf` javobida `Content-Security-Policy: sandbox` borligini tekshirish.
- **Kutiladigan natija:** Yuklangan fayllar va admin kiritadigan URL/iframe lar bo‘yicha defense-in-depth himoyasi to‘liq yopiladi.

---

### `SEC-07` — `verifyCsrfOrigin` da `Origin`/`Referer` Yo‘q So‘rovlarga Ruxsat Berish va `X-Forwarded-Host` Trust
- **ID:** `SEC-07`
- **Muammo nomi:** `Origin`/`Referer` bo‘lmaganda CSRF tekshiruvidan o‘tkazib yuborish
- **Severity:** MEDIUM
- **Ishonchlilik:** POTENTIAL *(Zamonaviy brauzerlarda `SameSite=Lax` va `Sec-Fetch-Site: cross-site` tekshiruvi mavjud, biroq eski mijozlar yoki proksi konfiguratsiyasida zaiflik qoladi)*
- **Fayl manzili:** `src/lib/auth.ts`
- **Qator raqami:** `auth.ts:209-258`
- **Muammo tavsifi:** `verifyCsrfOrigin` `if (!sourceHeader) return true;` (`224-226`) qaytargan va `x-forwarded-host` headerini `allowedHosts` ga qo‘shgan (`236-237`).
- **Texnik sabab:** Non-browser API testlar (`curl`/`Vitest` `NextRequest`) `Origin` yubormaganligi uchun `return true` qoldirilgan.
- **Foydalanuvchiga ta'siri:** Odatdagi foydalanuvchiga ta’sirsiz, ammo himoya qatlami kuchsizlanadi.
- **Xavfsizlik yoki biznes xavfi:** Agar proksi `X-Forwarded-Host` ni tozalamasa yoki eski brauzer `Sec-Fetch-Site` yubormasa, CSRF xavfi ortadi.
- **Tavsiya etilgan yechim:** Production da `POST`/`PUT`/`PATCH`/`DELETE` so‘rovlarda `Origin` yoki `Sec-Fetch-Site: same-origin` ni majburiy talab qilish; `x-forwarded-host` ga faqat `TRUST_PROXY=true` va ruxsat etilgan domen ro‘yxati (`NEXT_PUBLIC_SITE_URL`) bo‘lganda ishonish.
- **Kerakli o'zgarishlar:** `src/lib/auth.ts`
- **Tuzatish murakkabligi:** Past
- **Tuzatishdan keyingi test:** `Origin` va `Sec-Fetch-Site` siz mutatsiya so‘rov yuborganda `403` qaytishini tekshirish.
- **Kutiladigan natija:** Qat’iy CSRF himoyasi.

---

### `SEC-08` — Default Admin Parol/Secret Konfiguratsiyasi va `COOKIE_SECURE="false"` Xavfi
- **ID:** `SEC-08`
- **Muammo nomi:** `seed.ts` va `.env` dagi default kredensial/secret hamda `COOKIE_SECURE="false"` tuzog‘i
- **Severity:** MEDIUM
- **Ishonchlilik:** CONFIRMED (kodda) / POTENTIAL (production `.env` da)
- **Fayl manzili:** `src/prisma/seed.ts`, `src/lib/session-edge.ts`, `src/lib/auth.ts`, `src/.env.example`, `src/.env`
- **Qator raqami:** `seed.ts:1237-1252`, `session-edge.ts:14-25`, `auth.ts:147-152`, `.env.example:7-11`
- **Muammo tavsifi:** `seed.ts` har safar ishga tushganda `ADMIN_DEFAULT_PASSWORD` (default `'AdminKmb2026!'`) bilan admin parolini `upsert` (`update: { passwordHash }`) qilib ustidan yozib yuboradi! Shuningdek, `.env.example` da `COOKIE_SECURE="false"` yozilgan — agar deploy qiluvchi buni nusxalab o‘zgartirmasa, HTTPS da ham cookie `Secure` flagsiz ketadi. `session-edge.ts:18` esa production da secret uzunligini 16 belgi bilan cheklagan (`.env.example` dagi 32 belgi talabidan kam).
- **Texnik sabab:** Seed skripti mavjud admin parolini saqlab qolish (`create` faqat yo‘q bo‘lsa) o‘rniga `update` da ham parolni yangilaydi.
- **Foydalanuvchiga ta'siri:** Production da `prisma db seed` qayta ishga tushirilsa, mijoz o‘zgartirgan kuchli parol qayta default `'AdminKmb2026!'` ga tushib qolishi mumkin!
- **Xavfsizlik yoki biznes xavfi:** Admin panelni ommaviy ma’lum default parol bilan egallab olish va HTTP orqali sessiya cookie chiqib ketishi.
- **Tavsiya etilgan yechim:** `seed.ts` da `update: {}` (mavjud admin parolini o‘zgartirmaslik), `AUTH_SECRET` kamida 32 belgi talabi, `resolveCookieSecure` da `NODE_ENV === 'production'` va HTTPS da `Secure: true` ni majburlash.
- **Kerakli o'zgarishlar:** `src/prisma/seed.ts`, `src/lib/session-edge.ts`, `src/lib/auth.ts`, `src/.env.example`.
- **Tuzatish murakkabligi:** Past
- **Tuzatishdan keyingi test:** Seed qayta yurganda mavjud admin paroli saqlanib qolishini tekshirish.
- **Kutiladigan natija:** Deployment paytida tasodifiy parol tiklanib ketishi va kuchsiz cookie sozlamasi bartaraf etiladi.

---

### `SEC-09` — Login Timing Oracle (Email Enumeration) va Cheklanmagan Request Body Hajmi
- **ID:** `SEC-09`
- **Muammo nomi:** Mavjud/mavjud bo‘lmagan admin emailini javob vaqti orqali aniqlash imkoniyati
- **Severity:** MEDIUM
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/app/api/admin/auth/login/route.ts`, `src/app/api/leads/route.ts`
- **Qator raqami:** `login/route.ts:63-67,92`, `leads/route.ts:15`
- **Muammo tavsifi:** `const isValid = user ? await verifyPassword(password, user.passwordHash) : false;` — foydalanuvchi topilmasa `bcrypt.compare` (~50–100 ms) bajarilmaydi va darhol `401` qaytadi. Shuningdek, `401` javobida `remainingAttempts` maydoni qaytariladi. `POST /api/leads` esa `req.json()` dan oldin `Content-Length`/body hajmini cheklamaydi.
- **Texnik sabab:** Constant-time dummy bcrypt tekshiruvi yo‘q.
- **Foydalanuvchiga ta'siri:** Yo‘q, faqat admin autentifikatsiya endpointiga tegishli.
- **Xavfsizlik yoki biznes xavfi:** Hujumchi admin email ro‘yxatini aniqlab, maqsadli phishing/brute-force uyushtirishi va katta JSON yuborib CPU/RAM ni band qilishi mumkin.
- **Tavsiya etilgan yechim:** Foydalanuvchi topilmaganda ham doimiy dummy bcrypt hash bilan `verifyPassword(password, DUMMY_HASH)` chaqirish, `remainingAttempts` ni olib tashlash, `/api/leads` va boshqa JSON API larda max body hajmini (masalan, 32KB–1MB) tekshirish.
- **Kerakli o'zgarishlar:** `src/app/api/admin/auth/login/route.ts`, `src/app/api/leads/route.ts`.
- **Tuzatish murakkabligi:** Past
- **Tuzatishdan keyingi test:** Mavjud va mavjud bo‘lmagan email uchun javob vaqtlarini solishtirish.
- **Kutiladigan natija:** Timing orqali admin emailini aniqlash yopiladi.

---

### `SEC-10` — Dependency Zaifliklari (`npm audit`: 13 ta ma’lum CVE/GHSA)
- **ID:** `SEC-10`
- **Muammo nomi:** Runtime va Dev paketlarda aniqlangan zaifliklar (`zod`, `postcss`/`next`, `vitest`, `prisma`)
- **Severity:** HIGH
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/package.json`, `src/package-lock.json`
- **Qator raqami:** `package.json:27-62`
- **Muammo tavsifi:** Read-only `npm --prefix src audit --json` natijasida jami **13 ta zaiflik** aniqlandi (`3 critical`, `6 high`, `4 moderate`):
  - **Production runtime’ga ta’sir qiladiganlar:**
    - `zod` (`^3.25.76` < `4.6.6`, **High**, `GHSA-mrhx-c7xc-m3w5`) — katta/cheklangan kolleksiyalarni validatsiya qilishda xotira to‘lishi (Memory exhaustion).
    - `postcss` (**High**: `GHSA-qx2v-qp2m-jg93`, `GHSA-6g55-p6wh-862q`, `GHSA-fxqj-rqcc-2cmp`, `GHSA-r28c-9q8g-f849`) `next` (`^15.5.29`, Moderate) va `@tailwindcss/typography` (`postcss-selector-parser`, Moderate) orqali.
  - **Faqat Dev/Build/Test muhitida (runtime ga kirmaydi):**
    - `vitest` (`^3.2.7`) orqali **Critical**: `tinypool` (`GHSA-5gmw-xhrv-c9v3`, `GHSA-85c8-ppgw-ccpr` Prototype Pollution → RCE), `cross-spawn` (`GHSA-ghv9-86vm-4v8m` Windows batch command injection), `@vitest/mocker` (**Moderate**: `GHSA-82fw-gwwq-j7x9`, `GHSA-qxg6-89mg-rqv8`).
    - `prisma` (`^6.19.3`) orqali **High**: `@prisma/config` → `deepmerge-ts`, `effect` (`ReDoS`).
- **Texnik sabab:** Paket versiyalari eskirgan.
- **Foydalanuvchiga ta'siri:** `zod` zaifligi public `/api/leads` da juda katta payload kelganda server xotirasini band qilishi mumkin.
- **Xavfsizlik yoki biznes xavfi:** DoS (runtime) va CI/dev muhitida supply-chain riski.
- **Tavsiya etilgan yechim:** Audit tugagach alohida PR da `zod` (v4 yoki patched release + API body size limit), `next`, `vitest` (v4+) va `prisma` ni yangilab, `npm audit` va to‘liq regressiya testlarini o‘tkazish.
- **Kerakli o'zgarishlar:** `src/package.json`, `src/package-lock.json` (hozirda cheklov bo‘yicha o‘zgartirilmadi).
- **Tuzatish murakkabligi:** O‘rta (Zod v3→v4 va Prisma v6→v7 breaking changelarini tekshirish kerak)
- **Tuzatishdan keyingi test:** `npm audit --omit=dev`, `npm run typecheck`, `npm run test`, `npm run build`.
- **Kutiladigan natija:** Runtime va CI dependency zaifliklari minimumga tushiriladi.

---

## 6. Bug Audit

### `BUG-01` — `sanitizePlainText` Oddiy Matndagi `&`, `<`, `>` Belgilarini HTML Entityga Aylantirishi va Excerptlarda So‘zlarni Yopishtirib Qo‘yishi
- **ID:** `BUG-01`
- **Muammo nomi:** `sanitizePlainText` DB ga `&amp;`/`&lt;` yozadi va HTML excerptda so‘zlarni birlashtiradi
- **Severity:** HIGH
- **Ishonchlilik:** CONFIRMED *(Node orqali `sanitize-html` da empirik tasdiqlandi)*
- **Fayl manzili:** `src/lib/sanitize.ts`, `src/app/api/leads/route.ts`, `src/app/api/admin/{clinics,directions,library,reviews,tariffs,team,settings}/route.ts`, `src/app/[lang]/page.tsx`, `src/app/[lang]/library/page.tsx`, `src/app/[lang]/library/[slug]/page.tsx`, `src/app/[lang]/directions/[slug]/page.tsx`
- **Qator raqami:** `sanitize.ts:113-116`, `page.tsx:506`, `library/page.tsx:62-63`, `library/[slug]/page.tsx:39,90`
- **Muammo tavsifi:** `sanitizePlainText("Qabul & Maslahat")` real tekshiruvda `"Qabul &amp; Maslahat"` qaytaradi; `sanitizePlainText("<p>Bir</p><p>Ikki</p>")` esa `"BirIkki"` qaytaradi. Chunki React JSX matnni avtomatik escape qiladi, DB ga `&amp;` bo‘lib tushgan matn foydalanuvchiga aynan `Qabul &amp; Maslahat` shaklida ko‘rinadi; maqola excerptlari va `readTimeMinutes` hisobida esa paragraf/sarlavhalar orasidagi bo‘shliq yo‘qolib so‘zlar qo‘shilib ketadi.
- **Texnik sabab:** `sanitize-html` kutubxonasi plain-text rejimida ham chiqishni HTML-encoded string sifatida qaytaradi va teglarni o‘rniga bo‘shliq qo‘ymasdan olib tashlaydi.
- **Foydalanuvchiga ta'siri:** Ism/xabar/sarlavha/tavsifda `&` (masalan `Check-up & Davolanish`, `P&P`) yoki `<` belgisi ishlatilsa buzilgan `&amp;` ko‘rinadi; maqola kartochkalarida sarlavha va birinchi paragraf matni yopishib chiqadi.
- **Xavfsizlik yoki biznes xavfi:** Kontent sifati va brend ishonchliligining buzilishi, SEO `meta description` ichida `&amp;` va yopishgan so‘zlar chiqishi.
- **Tavsiya etilgan yechim:** Oddiy matn kiritish (plain text input) uchun DB ga yozishdan oldin HTML-encode qilmaslik (React/Prisma/Telegram uchun alohida output encoding mavjud), HTML dan oddiy matn (excerpt) olishda esa avval blok teglar (`</p>`, `</h2>`, `</li>`, `<br>`) dan keyin bo‘shliq qo‘yib teglarni olib tashlash va HTML entitylarni decode qilish (`he` yoki regex/DOMParser).
- **Kerakli o'zgarishlar:** `src/lib/sanitize.ts` da `htmlToPlainText` va `normalizePlainInput` ni ajratish.
- **Tuzatish murakkabligi:** Past (0.5 kun)
- **Tuzatishdan keyingi test:** `"Qabul & Maslahat"` saqlanganda sahifada `"Qabul & Maslahat"` chiqishini, `"<p>Bir</p><p>Ikki</p>"` esa `"Bir Ikki"` bo‘lishini unit test bilan tekshirish.
- **Kutiladigan natija:** Matnlar buzilmasdan toza ko‘rinadi va o‘qish vaqti to‘g‘ri hisoblanadi.

---

### `BUG-02` — PDF Sertifikatlar `CertificateGallery` va `ImageLightbox` da Sinib Qolishi
- **ID:** `BUG-02`
- **Muammo nomi:** Admin panelda yuklangan `.pdf` sertifikatlar ommaviy `/about` sahifasida rasm tegida ochilib buziladi
- **Severity:** HIGH
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/app/admin/settings/page.tsx`, `src/components/public/CertificateGallery.tsx`, `src/components/public/ImageLightbox.tsx`
- **Qator raqami:** `settings/page.tsx:342-345`, `CertificateGallery.tsx:34-40`, `ImageLightbox.tsx:70`
- **Muammo tavsifi:** `AdminSettingsPage` sertifikatlar bo‘limida `accept="...,application/pdf"` orqali PDF fayl yuklashga ruxsat beradi (`/uploads/<uuid>.pdf`). Biroq `CertificateGallery` har bir `cert.url` ni to‘g‘ridan-to‘g‘ri Next.js `<Image src={cert.url} />` komponentiga uzatadi va bosilganda `ImageLightbox` ichidagi `<img src={src} />` ni ochadi.
- **Texnik sabab:** `cert.url.toLowerCase().endsWith('.pdf')` holati tekshirilmagan (`Admin` `ImageUpload.tsx:57` da `isPdf` tekshiruvi bor, lekin public komponentlarda yo‘q).
- **Foydalanuvchiga ta'siri:** Agar mijoz Koreya SSV litsenziyasini PDF formatda yuklasa, `/[lang]/about` sahifasida litsenziya rasmi o‘rniga singan rasm belgisi chiqadi va bemor uni ko‘ra olmaydi.
- **Xavfsizlik yoki biznes xavfi:** Saytning eng muhim ishonch elementi (rasmiy vazirlik litsenziyasi) ko‘rinmay qolishi.
- **Tavsiya etilgan yechim:** `CertificateGallery` da `isPdf` bo‘lsa chiroyli PDF hujjat kartochkasi + yangi oynada ochish (`<a href={cert.url} target="_blank" rel="noopener noreferrer">`) yoki PDF ko‘rish tugmasini chiqarish (`<Image>` chaqirmasdan).
- **Kerakli o'zgarishlar:** `src/components/public/CertificateGallery.tsx`
- **Tuzatish murakkabligi:** Past (2 soat)
- **Tuzatishdan keyingi test:** Admin sozlamalarda PDF sertifikat qo‘shib `/uz/about` sahifasida singan rasm va 400/500 `/_next/image` xatosi chiqmasligini tekshirish.
- **Kutiladigan natija:** Ham rasm (`.webp`), ham PDF sertifikatlar benuqson ko‘rinadi.

---

### `BUG-03` — Tashqi `https://` Rasm URL Kiritilganda Next.js Image Optimizer Runtime 500 Berishi
- **ID:** `BUG-03`
- **Muammo nomi:** `next.config.ts` `remotePatterns` va validatorlar orasidagi nomuvofiqlik
- **Severity:** HIGH
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/next.config.ts`, `src/lib/validators.ts`, `src/app/[lang]/**/*.tsx`
- **Qator raqami:** `next.config.ts:13-16`, `validators.ts:11-22,106,177,215,236,262,300`
- **Muammo tavsifi:** Admin API lari va validatorlari `coverImage`, `logo`, `photo`, `resultImages` maydonlariga istalgan `https://...` URL kiritishga ruxsat beradi (`isSafeUrlOrPath`), lekin `next.config.ts` `images.remotePatterns` faqat `img.youtube.com` va `i.ytimg.com` ni o‘tkazadi. Boshqa domendan rasm URL saqlansa, `<Image src="https://..." />` SSR paytida Next.js xatosi berib butun sahifani **500** ga tushiradi.
- **Texnik sabab:** Next.js `<Image>` konfiguratsiyada ko‘rsatilmagan tashqi domenlar uchun render vaqtida exception otadi.
- **Foydalanuvchiga ta'siri:** Bosh sahifa, yo‘nalishlar, hamkorlar yoki kutubxona sahifasi to‘liq ishdan chiqadi (500 xato).
- **Xavfsizlik yoki biznes xavfi:** CMS administratori shifoxona saytidan to‘g‘ridan-to‘g‘ri rasm havolasi kiritib qo‘ysa sayt qulab tushadi.
- **Tavsiya etilgan yechim:** Rasmlar uchun yoki faqat `/uploads/...` / `/images/...` lokal/CDN domeniga ruxsat berish (validator va API da cheklash), yoki tashqi tasdiqlangan URL lar uchun `unoptimized` (oddiy `<img>` fallback) ishlatish.
- **Kerakli o'zgarishlar:** `src/lib/validators.ts`, `src/next.config.ts` yoki rasm wrapper komponenti.
- **Tuzatish murakkabligi:** Past
- **Tuzatishdan keyingi test:** Tashqi `https://` rasm URL saqlanganda API rad etishi yoki sahifa 500 bermasligini tekshirish.
- **Kutiladigan natija:** Tashqi URL tufayli sahifa qulashi (500) imkonsiz bo‘ladi.

---

### `BUG-04` — `LeadForm` va `B2BPartnerForm` da Qayta Yuborishda Turnstile Eskirishi, 422 Xatolar Yutilishi va Rate-Limit Tartibi
- **ID:** `BUG-04`
- **Muammo nomi:** Forma qayta tiklanganda Turnstile widgeti yangilanmasligi va xatolar noto‘g‘ri ko‘rsatilishi
- **Severity:** MEDIUM
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/components/forms/LeadForm.tsx`, `src/components/public/B2BPartnerForm.tsx`, `src/app/api/leads/route.ts`
- **Qator raqami:** `LeadForm.tsx:110-130,194-202`, `B2BPartnerForm.tsx:43-59,134-142`, `leads/route.ts:45-60,69`
- **Muammo tavsifi:**
  1. Ariza muvaffaqiyatli yuborilgandan 5 soniya o‘tgach `LeadForm` va `B2BPartnerForm` maydonlarni tozalaydi, lekin `turnstileToken` ni tozalamaydi va `TurnstileWidget` ni reset qilmaydi. Cloudflare Turnstile tokeni bir martalik bo‘lgani uchun ikkinchi urinishda backend `siteverify_failed` qaytaradi.
  2. Client forma faqat `429` statusni alohida ushlaydi; `422` validatsiya yoki Turnstile xatosi kelganda ham foydalanuvchiga "Serverda xatolik" (`errors.serverError`) chiqaradi.
  3. Server `POST /api/leads` rate-limitni (`3/5 daq`) Zod validatsiyasidan oldin hisoblab qo‘yadi — 3 marta telefon raqam formatida xato qilgan bemor 5 daqiqaga bloklanadi.
- **Texnik sabab:** Reset mantiqida widget key/reset holati unutilgan va `response.json()` dan `errors` o‘qilmagan.
- **Foydalanuvchiga ta'siri:** Bemor ketma-ket ikkinchi ariza yuborolmaydi yoki xato maydonini tushunmaydi.
- **Xavfsizlik yoki biznes xavfi:** Potensial bemorlarning arizasi yo‘qotilishi.
- **Tavsiya etilgan yechim:** `TurnstileWidget` ga `resetKey` prop qo‘shib form resetda increment qilish; 422 javobdagi aniq maydon xatosini UI da ko‘rsatish; `/api/leads` da validatsiyani `checkLeadRateLimit` dan oldinga (yoki alohida burst limitdan keyinga) ko‘chirish.
- **Kerakli o'zgarishlar:** `TurnstileWidget.tsx`, `LeadForm.tsx`, `B2BPartnerForm.tsx`, `src/app/api/leads/route.ts`.
- **Tuzatish murakkabligi:** Past (0.5 kun)
- **Tuzatishdan keyingi test:** E2E testda forma resetidan keyin `turnstileToken` yangilanishini va invalid payloadda 422 xabari ko‘rinishini tekshirish.
- **Kutiladigan natija:** Qayta ariza yuborish va validatsiya UX i muammosiz ishlaydi.

---

### `BUG-05` — `TariffsPage` da `excluded` Maydonining Boshqa Tillarga Fallback Qilmasligi
- **ID:** `BUG-05`
- **Muammo nomi:** `ru`/`en`/`ko` tillarida tarifning "Kiritilmagan" (`excluded`) ro‘yxati yo‘qolib qolishi
- **Severity:** MEDIUM
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/app/[lang]/tariffs/page.tsx`
- **Qator raqami:** `tariffs/page.tsx:88-102`
- **Muammo tavsifi:** `included` ro‘yxati `uz` ga fallback qiladi (`getLocalizedStringArray`), biroq `excluded` uchun `rawExcludedCurrent.trim() === '[]'` bo‘lsa majburan `[]` qaytariladi. Admin `PUT /api/admin/tariffs` orqali saqlaganda bo‘sh til maydonlari `"[]"` sifatida saqlanadi, natijada `uz` da ko‘ringan "Kiritilmagan xizmatlar" `ru`/`en`/`ko` tillarida umuman ko‘rinmay qoladi.
- **Texnik sabab:** Seed/bo‘sh `[]` holatini farqlash uchun qo‘yilgan shart boshqa tilda tarjima qoldirilmagan haqiqiy qiymatlarni ham yashirib qo‘ygan.
- **Foydalanuvchiga ta'siri:** Xorijiy bemorlar tarifga nimalar kirmasligini (masalan, aviabilet/viza/shifoxona to‘lovi) ko‘rmay qolib noto‘g‘ri tasavvurga kelishi mumkin.
- **Xavfsizlik yoki biznes xavfi:** Tarif shartlari noaniq ko‘rinishi (mijozlar bilan tushunmovchilik).
- **Tavsiya etilgan yechim:** `excluded` uchun ham `src/lib/i18n-helpers.ts` dagi standart `getLocalizedStringArray` fallbackidan foydalanish (agar umuman `excluded` bo‘lmasa, barcha tillarda bo‘sh bo‘ladi).
- **Kerakli o'zgarishlar:** `src/app/[lang]/tariffs/page.tsx`
- **Tuzatish murakkabligi:** Juda past (15 daqiqa)
- **Tuzatishdan keyingi test:** Faqat `excluded_uz` to‘ldirilgan tarifni `/ru/tariffs` da ochib ro‘yxat chiqishini tekshirish.
- **Kutiladigan natija:** Barcha 4 tilda tarif tarkibi izchil fallback bilan ko‘rinadi.

---

### `BUG-06` — `ContactPage` Admin `work_hours_*` ni, `Header`/`Footer` esa `settings.logo` ni E’tiborsiz Qoldirishi
- **ID:** `BUG-06`
- **Muammo nomi:** Admin panelda o‘zgartiriladigan ish vaqti va sayt logotipi ommaviy sahifalarda aks etmasligi
- **Severity:** MEDIUM
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/app/[lang]/contact/page.tsx`, `src/components/layout/Header.tsx`, `src/components/layout/Footer.tsx`, `src/app/admin/settings/page.tsx`
- **Qator raqami:** `contact/page.tsx:157-158`, `Header.tsx:60`, `Footer.tsx:32`, `settings/page.tsx:194-200,273-277`
- **Muammo tavsifi:** Admin `/admin/settings` da `work_hours_uz/ru/en/ko` va `logo` ni tahrirlash/yuklash imkoniyati bor (`site-settings.ts` da saqlanadi). Biroq `ContactPage` ish vaqtini `messages/*.json` dagi statik `t('kstHours')` / `t('uztHours')` dan oladi, `Header` esa `/images/logo-dark.svg` ni, `Footer` esa `/images/logo-light.svg` ni hardcode qilgan.
- **Texnik sabab:** Dinamik `settings` maydonlari UI komponentlarga ulanmay qolib ketgan.
- **Foydalanuvchiga ta'siri:** Sayt egasi admin paneldan ish vaqtini yoki logotipni yangilasa ham ommaviy saytda eski ma’lumot ko‘rinaveradi.
- **Xavfsizlik yoki biznes xavfi:** CMS boshqaruviga ishonch yo‘qolishi va eskirgan aloqa ma’lumoti ko‘rsatilishi.
- **Tavsiya etilgan yechim:** `ContactPage` da `getLocalizedField(settings, 'work_hours', lang)` (fallback bilan `t('kstHours')`), `Header` da esa `settings.logo || '/images/logo-dark.svg'` ni ishlatish (`LangLayout` dan `Header` ga `logo` uzatish).
- **Kerakli o'zgarishlar:** `src/app/[lang]/contact/page.tsx`, `src/app/[lang]/layout.tsx`, `src/components/layout/Header.tsx`.
- **Tuzatish murakkabligi:** Past (1 soat)
- **Tuzatishdan keyingi test:** Admin sozlamalarda `work_hours_uz` va `logo` ni o‘zgartirib `/uz/contact` hamda headerda yangilanganini tekshirish.
- **Kutiladigan natija:** Admin sozlamalari barcha joyda real vaqtda ishlaydi.

---

### `BUG-07` — `AdminLeadsPage` da Pagination UI Yo‘qligi, Debouncesiz Qidiruv Race Conditioni va PostgreSQL Case-Sensitive Search
- **ID:** `BUG-07`
- **Muammo nomi:** Admin panelda 25 tadan keyingi arizalar ko‘rinmasligi va qidiruvdagi poyga holati (race condition)
- **Severity:** MEDIUM
- **Ishonchlilik:** CONFIRMED *(Hozirda `dev.db` da 37 ta ariza bor va UI faqat 25 tasini yuklaydi)*
- **Fayl manzili:** `src/app/admin/leads/page.tsx`, `src/app/api/admin/leads/route.ts`, `src/app/api/admin/library/route.ts`
- **Qator raqami:** `admin/leads/page.tsx:69-99,138-143`, `api/admin/leads/route.ts:22-33,75-94`, `api/admin/library/route.ts:30-37`
- **Muammo tavsifi:** Backend `/api/admin/leads` `page` va `limit=25` bo‘yicha sahifalab qaytaradi (`totalPages`), lekin `AdminLeadsPage` da sahifa almashtirish tugmalari (`Next`/`Prev`) umuman yo‘q! Qidiruv inputida esa har bir harf bosilganda darhol `fetch` ketadi (debounce va `AbortController` yo‘q — sekinroq eski so‘rov javobi yangi natijani ustidan yozishi mumkin). Bundan tashqari, `leads/route.ts:28-32` va `library/route.ts:31-36` da `{ contains: q }` ishlatilgan — PostgreSQL da bu katta-kichik harfga sezgir (case-sensitive)!
- **Texnik sabab:** UI da `page` state qo‘shilmagan, qidiruv debounce qilinmagan, PostgreSQL `mode: 'insensitive'` hisobga olinmagan.
- **Foydalanuvchiga ta'siri:** Menejer 25 tadan eski arizalarni ko‘ra olmaydi; tez yozganda jadval miltillaydi/noto‘g‘ri natija qoladi; PostgreSQL da kichik harf bilan `"alisher"` qidirilsa `"Alisher"` chiqmaydi.
- **Xavfsizlik yoki biznes xavfi:** Bemor arizalarining ko‘rinmay qolishi va admin unumdorligining pasayishi.
- **Tavsiya etilgan yechim:** `AdminLeadsPage` ga `page` state + pagination tugmalari, `300ms` debounce va `AbortController` qo‘shish; PostgreSQL rejimi uchun `mode: 'insensitive'` (yoki raw/adapter) qo‘llash.
- **Kerakli o'zgarishlar:** `src/app/admin/leads/page.tsx`, `src/app/api/admin/{leads,library}/route.ts`.
- **Tuzatish murakkabligi:** Past (0.5 kun)
- **Tuzatishdan keyingi test:** 30+ arizada 2-sahifaga o‘tish va tez qidiruvda oxirgi so‘rov g‘olib chiqishini tekshirish.
- **Kutiladigan natija:** Barcha arizalar qulay ko‘rinadi va qidiruv aniq ishlaydi.

---

### `BUG-08` — `AdminLibraryPage` Vaqt Mintaqasi Siljishi, YouTube Havolasi, Hardcoded Selectlar va Yutilgan API Xatolari
- **ID:** `BUG-08`
- **Muammo nomi:** Admin formalardagi mayda funksional va ma’lumot yaxlitligi xatolari
- **Severity:** LOW
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/app/admin/library/page.tsx`, `src/app/[lang]/library/[slug]/page.tsx`, `src/app/admin/reviews/page.tsx`, `src/app/admin/clinics/page.tsx`, `src/app/admin/tariffs/page.tsx`, `src/app/admin/team/page.tsx`
- **Qator raqami:** `admin/library/page.tsx:133,166`, `library/[slug]/page.tsx:204-214`, `admin/reviews/page.tsx:138-139,307-332`, `admin/clinics/page.tsx:135-136,364`, `admin/tariffs/page.tsx:159-160`, `admin/team/page.tsx:124-125`
- **Muammo tavsifi:**
  1. `AdminLibraryPage` `item.publishedAt.slice(0, 16)` (UTC vaqt) ni `<input type="datetime-local">` ga qo‘yadi va saqlashda `new Date(form.publishedAt).toISOString()` qiladi — har safar tahrirlanganda nashr vaqti adminning mahalliy vaqt mintaqasiga (masalan, UZT +5 soat yoki KST +9 soat) siljib ketadi.
  2. `ArticleDetailPage` dagi `"YouTube videoni ko‘rish"` tugmasi (`<a href={article.youtubeUrl}>`) bazada saqlangan `/embed/` (`youtube-nocookie.com/embed/...`) URL ga olib boradi, oddiy YouTube watch sahifasiga (`https://www.youtube.com/watch?v=...`) emas.
  3. `AdminReviewsPage` va `AdminClinicsPage` yo‘nalishlarni bazadan olish o‘rniga `CANONICAL_DIRECTION_SLUGS` ni hardcode qilgan; agar yangi yo‘nalish qo‘shilsa u yerda ko‘rinmaydi va `ReviewsPage` da mavjud noodatiy davlat qiymati edit paytida birinchi variantga (`O'zbekiston`) o‘zgarib ketishi mumkin.
  4. `clinics`, `tariffs`, `reviews`, `team` admin sahifalari `!res.ok` bo‘lganda server qaytargan `json.error` ni ko‘rsatmaydi.
- **Texnik sabab:** Lokal/UTC konvertatsiya yordamchisi yozilmagan va dinamik ro‘yxatlar fetch qilinmagan.
- **Foydalanuvchiga ta'siri:** Maqola sanasi o‘zgarib qoladi, foydalanuvchi YouTube tugmasini bossa embed oyna ochiladi, admin xatolik sababini ko‘rmaydi.
- **Xavfsizlik yoki biznes xavfi:** Kontent ma’lumotlarining buzilishi va admin UX muammolari.
- **Tavsiya etilgan yechim:** `datetime-local` uchun mahalliy timezone formatlagich yozish; `extractYouTubeId()` orqali `watch?v=` havola yasash; yo‘nalishlar ro‘yxatini `/api/admin/directions` dan olish; xato xabarlarini toastda chiqarish.
- **Kerakli o'zgarishlar:** Yuqoridagi admin va maqola sahifalari.
- **Tuzatish murakkabligi:** Past (0.5 kun)
- **Tuzatishdan keyingi test:** Maqolani ochib o‘zgartirmasdan saqlaganda `publishedAt` o‘zgarmasligini tekshirish.
- **Kutiladigan natija:** Vaqt, YouTube linklari va admin selectlari aniq ishlaydi.

---

### `BUG-09` — `TurnstileWidget` da Script Yuklanish Xatosi Qayta Ishlanmasligi va Locale Switcher Nomuvofiqligi
- **ID:** `BUG-09`
- **Muammo nomi:** Turnstile CDN xatosida fallback yo‘qligi va desktop/mobile til almashtirgich farqi
- **Severity:** LOW
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/components/forms/TurnstileWidget.tsx`, `src/components/layout/LanguageSwitcher.tsx`, `src/components/layout/Header.tsx`
- **Qator raqami:** `TurnstileWidget.tsx:53-65`, `LanguageSwitcher.tsx:47`, `Header.tsx:46`
- **Muammo tavsifi:** `TurnstileWidget` `<script>` yuklanishida `onerror` handler qo‘ymagan; shuningdek desktop `LanguageSwitcher` `window.location.assign(...)` bilan to‘liq sahifani yangilasa, mobil drawer `router.replace(..., { locale })` orqali SPA navigatsiya qiladi (bu esa `HtmlLangSync.tsx` kabi qo‘shimcha DOM mutatsiyasini talab qilgan).
- **Texnik sabab:** Tarmoq xatosi ssenariysi hisobga olinmagan va ikkita joyda ikki xil navigatsiya usuli yozilgan.
- **Foydalanuvchiga ta'siri:** Turnstile script bloklansa foydalanuvchi tushunarsiz token xatosiga uchraydi; til almashtirish turlicha tezlikda ishlaydi.
- **Xavfsizlik yoki biznes xavfi:** Ariza konversiyasining pasayishi (bloklangan tarmoqlarda).
- **Tavsiya etilgan yechim:** `script.onerror` da xabar chiqarish va qayta urinish tugmasi qo‘shish; til almashtirishni bitta umumiy helper/komponentga birlashtirish.
- **Kerakli o'zgarishlar:** `TurnstileWidget.tsx`, `Header.tsx`, `LanguageSwitcher.tsx`.
- **Tuzatish murakkabligi:** Past
- **Tuzatishdan keyingi test:** Turnstile script URL ni bloklab xato xabari chiqishini va desktop/mobile til almashishini tekshirish.
- **Kutiladigan natija:** Barqaror widget yuklanishi va bir xil til almashtirish tajribasi.

---

## 7. Performance Audit (Sayt Tezligi va Web-Perf)

### `PERF-01` — Barcha Sahifalarda `force-dynamic`, `RootLayout` `headers()`, Nol Kesh/ISR va Dublikat DB So‘rovlari
- **ID:** `PERF-01`
- **Muammo nomi:** Statik/ISR keshning to‘liq o‘chirilganligi va bir so‘rovda takrorlanuvchi Prisma querylar
- **Severity:** HIGH
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/app/layout.tsx`, `src/app/[lang]/layout.tsx`, `src/lib/site-settings.ts`, `src/app/[lang]/page.tsx`, `src/app/[lang]/directions/page.tsx`, `src/app/[lang]/directions/[slug]/page.tsx`, `src/app/[lang]/tariffs/page.tsx`, `src/app/[lang]/library/page.tsx`, `src/app/[lang]/library/[slug]/page.tsx`, `src/app/[lang]/reviews/page.tsx`, `src/app/[lang]/about/page.tsx`, `src/app/[lang]/partners/page.tsx`, `src/app/[lang]/contact/page.tsx`
- **Qator raqami:** `layout.tsx:39`, `[lang]/layout.tsx:31`, `site-settings.ts:73-118`, `page.tsx:38,87`, `directions/[slug]/page.tsx:61,96,107`, `library/[slug]/page.tsx:33,68`
- **Muammo tavsifi:**
  1. `RootLayout` (`src/app/layout.tsx:39`) `await headers()` chaqiradi va barcha 10 ta asosiy ommaviy sahifa `export const dynamic = 'force-dynamic';` qo‘ygan. Natijada **hech bir ommaviy sahifa Next.js Full Route Cache yoki ISR dan foydalana olmaydi** — har bir tashrifda PostgreSQL/SQLite ga so‘rov ketadi va CDN edge kesh ishlamaydi.
  2. `getSiteSettingsSafe()` da `React.cache` ham, `unstable_cache` ham yo‘q. `LangLayout` (`[lang]/layout.tsx:31`) uni bir marta chaqiradi, so‘ngra `HomePage`, `DirectionsPage`, `DirectionDetailPage`, `AboutPage`, `PartnersPage`, `ContactPage` yana **qayta** `getSiteSettingsSafe()` chaqiradi (**2x identical `siteSetting.findMany()`**).
  3. `directions/[slug]` va `library/[slug]` sahifalarida `generateMetadata` ham, sahifa komponenti ham bir xil `findFirst` queryni **2 marta** yuboradi.
  4. Admin CRUD API routelaridan birortasi (`POST`/`PUT`/`PATCH`/`DELETE`) `revalidateTag` yoki `revalidatePath` chaqirmaydi (shuning uchun dasturchi `force-dynamic` ga majbur bo‘lgan).
- **Texnik sabab:** Kesh invalidatsiya (`revalidateTag`) o‘rniga barcha joyga `force-dynamic` qo‘yilgan va `React.cache` ishlatilmagan.
- **Foydalanuvchiga ta'siri:** TTFB (Time to First Byte) oshadi, ayniqsa O‘zbekiston/MDH dan Koreya/Yevropa serveriga so‘rov yuborganda har sahifaga o‘tishda DB + SSR kechikishi seziladi.
- **Xavfsizlik yoki biznes xavfi:** Trafik oshganda DB connection pool tez to‘ladi va PageSpeed/Core Web Vitals ballari pasayadi.
- **Tavsiya etilgan yechim:**
  - `getSiteSettingsSafe`, `getActiveDirectionBySlug`, `getPublishedArticleBySlug` ni `React.cache()` + `unstable_cache(..., { tags: [...] })` bilan o‘rash.
  - Ommaviy sahifalarda `force-dynamic` o‘rniga ISR (`export const revalidate = 300;` yoki `revalidateTag`) joriy qilish va barcha `/api/admin/**` mutatsiyalarida mos tag/pathlarni `revalidateTag`/`revalidatePath` qilish.
  - `RootLayout` dan `headers()` ni olib tashlab, `lang` ni faqat `[lang]/layout.tsx` ga bog‘lash (yoki `RootLayout` ni statik saqlash).
- **Kerakli o'zgarishlar:** `site-settings.ts`, `app/layout.tsx`, `[lang]/**`, `/api/admin/**`.
- **Tuzatish murakkabligi:** O‘rta (1–2 kun)
- **Tuzatishdan keyingi test:** `next build` da ommaviy sahifalar ISR/cache ga tushishini, admin o‘zgarishdan keyin esa sahifa darhol yangilanishini tekshirish.
- **Kutiladigan natija:** DB so‘rovlari 50–90% ga kamayadi va TTFB sezilarli tezlashadi.

---

### `PERF-02` — `POST /api/leads` Telegram API Javobini Sinxron Kutishi (~9.5 Soniyagacha Bloklash)
- **ID:** `PERF-02`
- **Muammo nomi:** Ariza yuborish API si Telegram tarmoq retry larini kutib qolishi
- **Severity:** MEDIUM
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/app/api/leads/route.ts`, `src/lib/telegram.ts`
- **Qator raqami:** `leads/route.ts:110`, `telegram.ts:167-240`
- **Muammo tavsifi:** `POST /api/leads` `await sendLeadTelegramNotification(createdLead.id)` ni kutadi. `sendLeadTelegramNotification` avval bazadan `lead` ni **qaytadan** `findUnique` qiladi (garchi `createdLead` hozirgina yaratilgan bo‘lsa ham!), keyin esa Telegram API ga `3000ms` timeout bilan 3 martagacha (`150ms` + `300ms` sleep bilan) so‘rov yuboradi. Telegram API sekinlashsa yoki vaqtinchalik uzilsa, foydalanuvchi `201` javobini **~9.45 soniyagacha** kutib qoladi.
- **Texnik sabab:** Telegram bildirishnomasi non-blocking background vazifa (`after()` / queue) sifatida emas, sinxron `await` bilan bajarilgan.
- **Foydalanuvchiga ta'siri:** Ariza yuborish tugmasi 5–10 soniya aylanib qotib turadi; mobil tarmoqda foydalanuvchi sahifani yopib ketishi mumkin.
- **Xavfsizlik yoki biznes xavfi:** Konversiya pasayishi va serverless function timeout xavfi.
- **Tavsiya etilgan yechim:** Next.js 15 ning `after()` (`import { after } from 'next/server'`) API sidagi background task orqali Telegramga yuborish (yoki bitta 2.5s timeout bilan yuborib, muvaffaqiyatsiz bo‘lsa `after()`/`cron` orqali retry qilish) hamda `sendLeadTelegramNotification` ga tayyor `createdLead` obyektini uzatib ortiqcha `findUnique` so‘rovini olib tashlash.
- **Kerakli o'zgarishlar:** `src/app/api/leads/route.ts`, `src/lib/telegram.ts`.
- **Tuzatish murakkabligi:** Past (0.5 kun)
- **Tuzatishdan keyingi test:** Telegram API ni 4s kechiktirib mock qilganda `/api/leads` baribir `<500ms` da `201` qaytarishini va fonda Telegram xabari yuborilishini tekshirish.
- **Kutiladigan natija:** Ariza topshirish lahzali (<300ms) bo‘ladi.

---

### `PERF-03` — `NextIntlClientProvider` Barcha 332 ta Tarjima Kalitini Clientga Serializatsiya Qilishi
- **ID:** `PERF-03`
- **Muammo nomi:** Barcha sahifa payloadiga keraksiz i18n namespace lari yuborilishi
- **Severity:** MEDIUM
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/app/[lang]/layout.tsx`, `src/messages/*.json`
- **Qator raqami:** `[lang]/layout.tsx:29-35`
- **Muammo tavsifi:** `LangLayout` `getMessages()` orqali butun JSON faylni (332 ta kalit — `privacy`, `seo`, `about`, `partners`, `home`, `contact` va h.k.) client `NextIntlClientProvider` ga beradi. Aslida client komponentlar (`Header`, `LanguageSwitcher`, `FloatingWidget`, `LeadForm`, `LeadModal`, `LibraryCatalog`, `ReviewsCatalog`, `TreatmentFinder`, `B2BPartnerForm`, `ImageLightbox`) faqat ma’lum namespace larni ishlatadi; `privacy` siyosati, `seo` matnlari va sahifa server kontentlari clientga yuborilishi shart emas.
- **Texnik sabab:** `NextIntlClientProvider` ga `messages` filtrlanmasdan to‘liq uzatilgan.
- **Foydalanuvchiga ta'siri:** Har bir sahifaning HTML/RSC hajmi va hydration vaqti ortadi.
- **Xavfsizlik yoki biznes xavfi:** Mobil internetda FCP va hydration tezligining sekinlashishi.
- **Tavsiya etilgan yechim:** `LangLayout` da clientga faqat umumiy client namespace larini (`common`, `nav`, `floatingWidget`, `leadModal`, `forms`, `errors`, `publicExtras`) berish; sahifaga xos client komponentlar uchun (`library`, `reviews`, `home`) faqat o‘sha sahifada kerakli qismni uzatish.
- **Kerakli o'zgarishlar:** `src/app/[lang]/layout.tsx` va kerakli sahifalar.
- **Tuzatish murakkabligi:** Past (0.5 kun)
- **Tuzatishdan keyingi test:** Next.js HTML RSC payload hajmini solishtirish (`privacy` va `seo` kalitlari client payloadda ko‘rinmasligi kerak).
- **Kutiladigan natija:** Kichikroq HTML/RSC payload va tezroq hydration.

---

### `PERF-04` — `/uploads/[filename]` Faylni To‘liq RAM ga Yuklashi (`fs.readFile`) va HTTP Conditional Kesh Yo‘qligi
- **ID:** `PERF-04`
- **Muammo nomi:** Yuklangan media fayllarni streaming siz va `ETag`/Range siz uzatish
- **Severity:** MEDIUM
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/app/uploads/[filename]/route.ts`
- **Qator raqami:** `uploads/[filename]/route.ts:24-33`
- **Muammo tavsifi:** Route har bir GET so‘rovda `fs.readFile(fullPath)` orqali butun faylni (PDF bo‘lsa 5MB gacha) xotiraga ko‘chiradi va `new Uint8Array(data)` yasab qaytaradi. `ETag`, `Last-Modified`, `304 Not Modified`, `Accept-Ranges` hamda stream (`fs.createReadStream`) qo‘llanilmagan.
- **Texnik sabab:** Sodda buffer read ishlatilgan.
- **Foydalanuvchiga ta'siri:** Katta PDF sertifikatlar yuklanayotganda xotira sarfi oshadi va qayta so‘rovlarda `304` ishlamaydi.
- **Xavfsizlik yoki biznes xavfi:** Ko‘p parallel PDF so‘rovlarida Node.js RAM spike va bandwidth sarfi.
- **Tavsiya etilgan yechim:** Object Storage (Supabase Storage / S3 + CDN) ga o‘tish (shuningdek `STAB-01` ni ham hal qiladi); agar lokal VPS qolsa, Nginx `location /uploads/` orqali to‘g‘ridan-to‘g‘ri statik uzatish yoki Node stream + `ETag` (`stat.mtimeMs`/`size`) qo‘llash.
- **Kerakli o'zgarishlar:** `src/app/uploads/[filename]/route.ts` (yoki Nginx/Storage migratsiyasi).
- **Tuzatish murakkabligi:** Past–O‘rta
- **Tuzatishdan keyingi test:** `If-None-Match` bilan `304` va katta PDF da stream javobini tekshirish.
- **Kutiladigan natija:** Past RAM sarfi va tez statik fayl yetkazish.

---

### `PERF-05` — Katalog Sahifalarida Barcha DB Yozuvlarini Xotirada Filtrlash (`Library`, `Reviews`, `Directions/[slug]`, `Dashboard`)
- **ID:** `PERF-05`
- **Muammo nomi:** Serverda pagination/filtr o‘rniga barcha qatorlarni yuklab clientda filtrlash
- **Severity:** MEDIUM
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/app/[lang]/library/page.tsx`, `src/app/[lang]/reviews/page.tsx`, `src/app/[lang]/directions/[slug]/page.tsx`, `src/lib/dashboard.ts`
- **Qator raqami:** `library/page.tsx:54-81`, `reviews/page.tsx:53-56`, `directions/[slug]/page.tsx:108-111,128-130`, `dashboard.ts:31-46`
- **Muammo tavsifi:**
  - `LibraryPage` bazadagi **barcha** chop etilgan maqolalarning to‘liq `body_*` matnini (`searchText: plainBody`) clientga uzatadi. Kontent ko‘paygan sari (masalan, 100+ maqola) HTML payload bir necha megabaytga yetadi.
  - `ReviewsPage` barcha sharhlarni olib clientga beradi, client esa `10` tadan kesib ko‘rsatadi.
  - `DirectionDetailPage` barcha klinikalarni olib `directionSlugs.includes(slug)` bilan JS da filtrlaydi.
  - `getDashboardStats()` 11 ta alohida parallel Prisma so‘rovini yuboradi.
- **Texnik sabab:** Dastlabki kichik seed ma’lumotlariga moslab client-side filtr yozilgan.
- **Foydalanuvchiga ta'siri:** Maqola va sharhlar soni ortishi bilan sahifa ochilishi va JSON hydration sekinlashadi.
- **Xavfsizlik yoki biznes xavfi:** Masshtablashish (Scalability) cheklovi.
- **Tavsiya etilgan yechim:** `Library` va `Reviews` uchun URL searchParams asosidagi server-side pagination + DB `where` filtrlari (yoki API route + `take`/`skip`), va `library/page.tsx` da full `body` ni clientga uzatmasdan serverda qidirish.
- **Kerakli o'zgarishlar:** `library/page.tsx`, `LibraryCatalog.tsx`, `reviews/page.tsx`, `ReviewsCatalog.tsx`, `dashboard.ts`.
- **Tuzatish murakkabligi:** O‘rta (1–2 kun)
- **Tuzatishdan keyingi test:** 100 ta test maqola bilan payload hajmi `PAGE_SIZE=9` darajasida qolishini tekshirish.
- **Kutiladigan natija:** Kontent o‘sishidan qat’i nazar barqaror sahifa hajmi va tezkor yuklanish.

---

### `PERF-06` — Mavjud Bo‘lmagan `'Pretendard'` Shrifti va `ClinicsMarquee` Harakat/Accessibility Kamchiligi
- **ID:** `PERF-06`
- **Muammo nomi:** Yuklanmagan font nomi, `/ko` da preload o‘chirilgan shrift va `reduced-motion` yo‘qligi
- **Severity:** LOW
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/app/globals.css`, `src/app/layout.tsx`, `src/components/public/ClinicsMarquee.tsx`
- **Qator raqami:** `globals.css:13,24,39-47`, `layout.tsx:15-21`, `ClinicsMarquee.tsx:18,25-46`
- **Muammo tavsifi:** `globals.css` `'Pretendard'` fontini e’lon qiladi, lekin loyihada `Pretendard` font fayli yo‘q. `ClinicsMarquee` klonlangan elementlarda `aria-hidden="true"` qo‘ymagan va `prefers-reduced-motion: reduce` bo‘lganda animatsiyani to‘xtatmaydi.
- **Texnik sabab:** CSS da ortiqcha font nomi qolib ketgan va accessibility media-query qo‘shilmagan.
- **Foydalanuvchiga ta'siri:** Kichik layout/font fallback va screen reader da klinikalar 2 marta o‘qilishi.
- **Xavfsizlik yoki biznes xavfi:** Kichik UX/a11y kamchiligi.
- **Tavsiya etilgan yechim:** `'Pretendard'` ni CSS dan olib tashlash (yoki haqiqiy subset ulash), `globals.css` ga `@media (prefers-reduced-motion: reduce)` qo‘shish, `ClinicsMarquee` ning 2-yarmiga `aria-hidden="true"` berish.
- **Kerakli o'zgarishlar:** `src/app/globals.css`, `src/components/public/ClinicsMarquee.tsx`.
- **Tuzatish murakkabligi:** Juda past
- **Tuzatishdan keyingi test:** Screen reader / snapshot da dublikat klinikalar yashirinishini tekshirish.
- **Kutiladigan natija:** Toza CSS va WCAG mosligi.

---

### `PERF-07` — Jonli Core Web Vitals (`LCP`, `INP`, `CLS`, `TTFB`, `FCP`) va Network Waterfall
- **ID:** `PERF-07`
- **Muammo nomi:** Production/Staging muhitida real browser trace olinmagan
- **Severity:** LOW
- **Ishonchlilik:** UNVERIFIED
- **Fayl manzili:** `N/A` (Runtime brauzer o‘lchovi)
- **Qator raqami:** `N/A`
- **Muammo tavsifi:** Audit faqat read-only statik kod tahlili asosida o‘tkazilgani va deployed production URL berilmagani sababli real `LCP`, `INP`, `CLS`, `TTFB`, `FCP` hamda real tarmoq waterfall qiymatlari o‘lchanmadi.
- **Texnik sabab:** Read-only audit cheklovi va jonli server yo‘qligi.
- **Foydalanuvchiga ta'siri:** Production hosting va DB latentsiyasi real tezlikka ta’sir qiladi — deploydan keyin o‘lchanishi shart.
- **Xavfsizlik yoki biznes xavfi:** TZ dagi Mobile >=85, Desktop >=90 PageSpeed talabi jonli tekshirilmagan.
- **Tavsiya etilgan yechim:** Staging/Production da Chrome DevTools MCP (`web-perf` trace) va Lighthouse orqali 4 til sahifalarini tekshirish.
- **Kerakli o'zgarishlar:** Avval `PERF-01`–`PERF-05` ni qo‘llash, so‘ngra o‘lchash.
- **Tuzatish murakkabligi:** Past
- **Tuzatishdan keyingi test:** Lighthouse Mobile/Desktop > 90, LCP < 2.5s, CLS < 0.1, INP < 200ms.
- **Kutiladigan natija:** Haqiqiy o‘lchovlar bilan tasdiqlangan tezlik.

---

## 8. SEO Audit

**Umumiy SEO holati:** Loyihada ko‘p tilli routing (`/uz`, `/ru`, `/en`, `/ko`), `canonical`, `hreflang` (+ `x-default`), `OpenGraph` (`og:locale`, `og:type`, `og:image`), `robots.ts`, `sitemap.ts` va 3 xil JSON-LD (`MedicalOrganization`, `FAQPage`, `Article`) allaqachon yaxshi poydevorga qo‘yilgan (`messages/{uz,ru,en,ko}.json` dagi title va description uzunliklari ham limitlarga mos: title 16–46 belgi, desc 42–114 belgi). Biroq quyidagi texnik SEO kamchiliklari aniqlandi:

### `SEO-01` — `NEXT_PUBLIC_SITE_URL` Default `http://localhost:3000` Fallback Xavfi
- **ID:** `SEO-01`
- **Muammo nomi:** Production env o‘rnatilmasa `canonical`, `hreflang`, `sitemap.xml` va `robots.txt` `localhost:3000` chiqarishi
- **Severity:** HIGH *(Ustuvorlik: Yuqori)*
- **Ishonchlilik:** POTENTIAL *(Lokal `.env` da `localhost:3000` borligi `CONFIRMED`; prod deployga bog‘liq)*
- **Fayl manzili:** `src/lib/seo.ts`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/layout.tsx`
- **Qator raqami:** `seo.ts:14-20`, `sitemap.ts:30`, `robots.ts:7`, `layout.tsx:24`
- **Muammo tavsifi:** `getSiteBaseUrl()` `NEXT_PUBLIC_SITE_URL` bo‘lmasa `'http://localhost:3000'` qaytaradi. Production da unutib qoldirilsa barcha SEO teglar noto‘g‘ri URL bilan chiqadi.
- **Texnik sabab:** Majburiy env tekshiruvi yo‘q (hatto `VERCEL_URL` yoki request host fallbacki ham yo‘q).
- **Foydalanuvchiga ta'siri:** Telegram/WhatsApp da havola ulashilganda `og:image` va `og:url` ishlamaydi.
- **Xavfsizlik yoki biznes xavfi:** Qidiruv tizimlari (Google/Yandex/Naver) saytni to‘g‘ri indeksatsiya qilmasligi.
- **Tavsiya etilgan yechim:** Production build/runtime da `NEXT_PUBLIC_SITE_URL` `https://` domen ekanini tekshirish (yoki `VERCEL_PROJECT_PRODUCTION_URL` fallback qo‘shish) va `localhost` bo‘lsa ogohlantirish/xato berish.
- **Kerakli o'zgarishlar:** `src/lib/seo.ts`
- **Tuzatish murakkabligi:** Past
- **Tuzatishdan keyingi test:** Production URL bilan `/sitemap.xml`, `/robots.txt` va `<link rel="canonical">` ni tekshirish.
- **Kutiladigan natija:** Barcha domen/SEO havolalari 100% haqiqiy HTTPS domenga ishora qiladi.

---

### `SEO-02` — Bo‘sh `FAQPage` JSON-LD, Twitter Cards Yo‘qligi va To‘liqsiz `Article` Schema
- **ID:** `SEO-02`
- **Muammo nomi:** `faqs` bo‘sh bo‘lganda ham `FAQPage` chiqishi va `twitter:card` meta teglari yetishmasligi
- **Severity:** MEDIUM *(Ustuvorlik: O‘rta)*
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/app/[lang]/directions/[slug]/page.tsx`, `src/lib/seo.ts`, `src/app/[lang]/library/[slug]/page.tsx`
- **Qator raqami:** `directions/[slug]/page.tsx:132-147`, `seo.ts:80-107`, `library/[slug]/page.tsx:105-125`
- **Muammo tavsifi:**
  1. `DirectionDetailPage` `faqs.length === 0` bo‘lsa ham `"mainEntity": []` bilan `<JsonLd data={faqJsonLd} />` ni chiqaradi — bu Google Rich Results da Schema xatosini keltirib chiqaradi.
  2. `buildPageMetadata` da `twitter` bo‘limi (`card: 'summary_large_image'`, `title`, `description`, `images`) umuman qo‘shilmagan.
  3. `Article` JSON-LD da `description` va `mainEntityOfPage: { '@type': 'WebPage', '@id': ... }` yetishmaydi.
- **Texnik sabab:** Shartli render (`faqs.length > 0`) faqat JSX qismiga (275-qator) qo‘yilgan, `JsonLd` (147-qator) ga qo‘yilmagan.
- **Foydalanuvchiga ta'siri:** X/Twitter va ba’zi messenjerlarda katta preview karta chiqmaydi.
- **Xavfsizlik yoki biznes xavfi:** Google Search Console da Structured Data ogohlantirishlari va CTR pasayishi.
- **Tavsiya etilgan yechim:** `faqs.length > 0 ? <JsonLd data={faqJsonLd} /> : null`; `buildPageMetadata` ga `twitter` kartalarini qo‘shish; `Article` JSON-LD ga `description` va `BreadcrumbList` qo‘shish.
- **Kerakli o'zgarishlar:** `directions/[slug]/page.tsx`, `src/lib/seo.ts`, `library/[slug]/page.tsx`.
- **Tuzatish murakkabligi:** Past
- **Tuzatishdan keyingi test:** FAQ siz yo‘nalish sahifasida `FAQPage` yo‘qligini va `meta[name="twitter:card"]` borligini tekshirish.
- **Kutiladigan natija:** Toza Rich Results va barcha ijtimoiy tarmoqlarda to‘liq link preview.

---

### `SEO-03` — `/admin/*` da `noindex` Meta Tegi Yo‘qligi va `sitemap.ts` da Dinamik `now`
- **ID:** `SEO-03`
- **Muammo nomi:** Admin sahifalarda `robots: noindex` yo‘qligi va `sitemap.xml` `lastmod` muammosi
- **Severity:** MEDIUM *(Ustuvorlik: O‘rta)*
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/app/admin/layout.tsx`, `src/app/sitemap.ts`
- **Qator raqami:** `admin/layout.tsx:1-20`, `sitemap.ts:31,53`
- **Muammo tavsifi:** `robots.txt` `/admin` ni bloklaydi, lekin Google/Yandex tashqi havola orqali topsa `noindex` bo‘lmagani uchun URL ni indekslashi mumkin (`/admin/login`). `sitemap.ts` esa barcha 36 ta statik URL uchun har crawl da `lastModified: new Date()` beradi, qidiruv botlari bunday sun’iy o‘zgaruvchi `lastmod` ni e’tiborsiz qoldiradi.
- **Texnik sabab:** `admin/layout.tsx` ga `metadata` qo‘shilmagan; `sitemap.ts` da statik sana o‘rniga `now` ishlatilgan.
- **Foydalanuvchiga ta'siri:** Yo‘q, lekin `/admin/login` qidiruv natijasida chiqib qolishi noqulay.
- **Xavfsizlik yoki biznes xavfi:** Admin login URL ining ommaviy qidiruvda ko‘rinishi va crawl budget isrofi.
- **Tavsiya etilgan yechim:** `admin/layout.tsx` da `export const metadata: Metadata = { robots: { index: false, follow: false } };` belgilash; `sitemap.ts` da statik sahifalar uchun doimiy build/release sana yoki eng so‘nggi kontent `updatedAt` ini ishlatish.
- **Kerakli o'zgarishlar:** `src/app/admin/layout.tsx`, `src/app/sitemap.ts`.
- **Tuzatish murakkabligi:** Juda past
- **Tuzatishdan keyingi test:** `/admin/login` HTML da `<meta name="robots" content="noindex, nofollow">` chiqishini tekshirish.
- **Kutiladigan natija:** Admin URL lar indeksdan to‘liq yopiladi va sitemap `lastmod` ishonchli bo‘ladi.

---

### `SEO-04` — Redirect Zanjiri (`/nonexistent` → `307` `/uz/nonexistent` → `404`) va `/` `307` Redirect
- **ID:** `SEO-04`
- **Muammo nomi:** Mavjud bo‘lmagan lokalsiz URL larda ortiqcha `307` redirect hop + `404`
- **Severity:** MEDIUM *(Ustuvorlik: Past-O‘rta)*
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/middleware.ts`, `src/i18n/routing.ts`, `src/messages/ko.json`
- **Qator raqami:** `middleware.ts:30-35`, `routing.ts:5-13`
- **Muammo tavsifi:** `next-intl` `localePrefix: 'always'` konfiguratsiyasida `/bogus-page` ga kirilganda avval `307 Temporary Redirect` bilan `/uz/bogus-page` ga yo‘naltiriladi va keyin `404` beradi. Bundan tashqari, `ko.json` dagi `seo.*Desc` lar 42–61 belgi atrofida (biroz qisqa).
- **Texnik sabab:** `next-intl` middleware barcha lokalsiz yo‘llarga default locale qo‘shib redirect qiladi.
- **Foydalanuvchiga ta'siri:** Yozishda adashilgan URL uchun ortiqcha server round-trip.
- **Xavfsizlik yoki biznes xavfi:** Kichik crawl budget yo‘qotishi va qidiruv botlari uchun 404 oldidagi 307 redirect.
- **Tavsiya etilgan yechim:** Ma’lum nomavjud yoki eski yo‘llar uchun middleware darajasida to‘g‘ridan-to‘g‘ri rewrite/404 qarorini ko‘rib chiqish (faqat haqiqiy route ildizlarini redirect qilish) va `ko.json` meta descriptionlarini 70–110 koreyscha belgiga boyitish.
- **Kerakli o'zgarishlar:** `src/middleware.ts`, `src/messages/ko.json`.
- **Tuzatish murakkabligi:** Past
- **Tuzatishdan keyingi test:** `/uz`, `/ru`, `/en`, `/ko` va `/nonexistent` HTTP status kodlarini tekshirish.
- **Kutiladigan natija:** Toza crawlability va kuchliroq `ko` snippetlar.

---

### `SEO-05` — Heading Ierarxiyasidagi Sakrash (`H2` siz `H3`) va `ClinicsMarquee` Dublikat Rasm/Matnlari
- **ID:** `SEO-05`
- **Muammo nomi:** Semantik heading tartibi va karusel dublikat elementlari
- **Severity:** LOW *(Ustuvorlik: Past)*
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/components/public/TreatmentFinder.tsx`, `src/components/layout/Footer.tsx`, `src/components/public/ClinicsMarquee.tsx`
- **Qator raqami:** `TreatmentFinder.tsx:33`, `Footer.tsx:47,102`, `ClinicsMarquee.tsx:18,26-46`
- **Muammo tavsifi:** `HomePage` `#directions` seksiyasida `TreatmentFinder` `<h3>` (`finderTitle`) chiqaradi, undan keyin esa `directionsTitle` `<h2>` keladi. `Footer` da `<h3>` lar `<h2>` siz turibdi. `ClinicsMarquee` `[...clinics, ...clinics]` orqali har bir shifoxona nomi va `alt` matnini HTML da ikki marta chiqaradi.
- **Texnik sabab:** Komponentlar mustaqil yozilgani uchun heading darajasi sahifa darajasi bilan moslanmagan.
- **Foydalanuvchiga ta'siri:** Screen reader foydalanuvchilari uchun navigatsiya tartibi biroz chalkashadi.
- **Xavfsizlik yoki biznes xavfi:** Semantik HTML va a11y ballarining biroz pasayishi.
- **Tavsiya etilgan yechim:** `TreatmentFinder` da `<h2>` (yoki `<p>`/`<div>`), `Footer` bo‘lim sarlavhalarida `<h2>` (yoki `<p className="...">`), `ClinicsMarquee` klonlangan elementlarida `aria-hidden="true"` va bo‘sh `alt=""` ishlatish.
- **Kerakli o'zgarishlar:** Yuqoridagi 3 ta komponent.
- **Tuzatish murakkabligi:** Juda past
- **Tuzatishdan keyingi test:** Lighthouse Accessibility va Heading outline tekshiruvi.
- **Kutiladigan natija:** Mukammal `H1 → H2 → H3` daraxti.

---

### `SEO-06` — Jonli Domen Crawl (`firecrawl-seo-audit`), Broken Linklar va SERP Tahlili
- **ID:** `SEO-06`
- **Muammo nomi:** Production domenda Firecrawl crawl va Google Search Console/SERP tekshiruvi o‘tkazilmagan
- **Severity:** LOW
- **Ishonchlilik:** UNVERIFIED
- **Fayl manzili:** `N/A`
- **Qator raqami:** `N/A`
- **Muammo tavsifi:** `FIRECRAWL_API_KEY` va deployed domen URL mavjud bo‘lmagani uchun jonli saytdagi tashqi broken linklar, haqiqiy Google/Naver/Yandex indeksatsiyasi va raqobatchilar SERP solishtiruvi bajarilmadi.
- **Texnik sabab:** Loyiha hali lokal muhitda, tashqi API kalitsiz.
- **Foydalanuvchiga ta'siri:** Deploydan keyin real crawl natijasida ko‘rinadigan tashqi link muammolari bo‘lishi mumkin.
- **Xavfsizlik yoki biznes xavfi:** Ko‘rinmagan indekslash xatolari.
- **Tavsiya etilgan yechim:** Domen ulangandan so‘ng `/firecrawl-seo-audit` bilan jonli crawl hamda Google Search Console / Naver Search Advisor / Yandex Webmaster tekshiruvini o‘tkazish.
- **Kerakli o'zgarishlar:** Production deploydan keyingi jarayon.
- **Tuzatish murakkabligi:** Past
- **Tuzatishdan keyingi test:** Sitemapdagi barcha URL larning `200 OK` ekani va Search Console da xato yo‘qligini tekshirish.
- **Kutiladigan natija:** Tasdiqlangan organik indeksatsiya.

---

## 9. Architecture & Code Quality

### `ARCH-01` — Admin API va Admin UI da Katta Hajmli Kod Dublikatsiyasi va Monolit Fayllar
- **ID:** `ARCH-01`
- **Muammo nomi:** 6 ta Admin CRUD API va 8 ta Admin sahifasida takrorlangan boilerplate hamda 450–650 qatorli fayllar
- **Severity:** HIGH
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/app/api/admin/{clinics,directions,library,reviews,tariffs,team}/**`, `src/app/admin/{directions,library,reviews,tariffs,leads,clinics,settings,team}/page.tsx`, `src/components/forms/LeadForm.tsx`, `src/components/public/B2BPartnerForm.tsx`
- **Qator raqami:** `admin/directions/page.tsx` (650 qator), `HomePage` (594 qator), `LeadForm.tsx` (586 qator), `admin/library/page.tsx` (534 qator), `admin/reviews/page.tsx` (481 qator), `admin/tariffs/page.tsx` (471 qator), `admin/leads/page.tsx` (451 qator), `admin/clinics/page.tsx` (441 qator), `admin/settings/page.tsx` (441 qator)
- **Muammo tavsifi:** Har bir admin `[id]/route.ts` faylida `guardAdminMutation`, `parsePositiveIntId`, `req.json()`, `PUT`/`PATCH` mantiqi qaytadan yozilgan (~1,400+ qator takroriy kod). UI tomonda esa har bir admin sahifa modal forma, jadval, state va API so‘rovlarini bitta katta `'use client'` faylda saqlaydi. `LeadForm` va `B2BPartnerForm` esa Turnstile/Honeypot/Phone/Submit mantiqini ikki marta yozgan.
- **Texnik sabab:** Umumiy `createCrudHandlers` factory va ajratilgan forma/hooks komponentlari yaratilmagan.
- **Foydalanuvchiga ta'siri:** Bevosita ko‘rinmaydi, lekin buglar (masalan `BUG-04` va `BUG-08` da ko‘rilganidek) bir faylda tuzatilsa, boshqasida qolib ketadi.
- **Xavfsizlik yoki biznes xavfi:** Texnik qarz (Maintainability) va xavfsizlik patchlarini bir nechta joyda unutib qoldirish xavfi.
- **Tavsiya etilgan yechim:** `lib/admin-crud.ts` umumiy API handler/wrapper yaratish; `useLeadSubmit` hookini ajratish; admin sahifalarini `Table` + `ModalForm` sub-komponentlariga bo‘lish.
- **Kerakli o'zgarishlar:** `src/lib/admin-crud.ts` (yangi), `src/app/api/admin/**`, `src/app/admin/**`, `LeadForm.tsx`, `B2BPartnerForm.tsx`.
- **Tuzatish murakkabligi:** O‘rta (2–3 kun)
- **Tuzatishdan keyingi test:** Typecheck, M2 API va E2E CMS testlarining to‘liq o‘tishi.
- **Kutiladigan natija:** ~40–50% kamroq boilerplate va markazlashtirilgan xavfsizlik/validatsiya nazorati.

---

### `ARCH-02` — Helper Dublikatsiyasi va Type-Unsafe `as unknown as Record<string, unknown>` Castlar
- **ID:** `ARCH-02`
- **Muammo nomi:** `i18n-helpers.ts` dagi mavjud funksiyani qayta yozish va ko‘p sonli `as unknown as` castlar
- **Severity:** MEDIUM
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/lib/i18n-helpers.ts`, `src/app/[lang]/directions/[slug]/page.tsx`, `src/app/[lang]/tariffs/page.tsx`, `src/app/[lang]/about/page.tsx`
- **Qator raqami:** `i18n-helpers.ts:22-63`, `directions/[slug]/page.tsx:19-32,39,44,123`, `tariffs/page.tsx:30-44,88-102`, `about/page.tsx:59,64,170`
- **Muammo tavsifi:** `i18n-helpers.ts` `getLocalizedStringArray()` funksiyasini eksport qiladi, ammo `directions/[slug]/page.tsx` (`getLocalizedDocsList`) va `tariffs/page.tsx` (`getLocalizedStringArray`) uni import qilmasdan aynan o‘zini qaytadan yozgan. Shu sabab `tariffs/page.tsx` da `BUG-05` kelib chiqqan. Bundan tashqari, `getLocalizedField` ga Prisma va custom interfeyslarni uzatishda `as unknown as Record<string, unknown>` ishlatilgan.
- **Texnik sabab:** `getLocalizedField` parametri `T extends Record<string, unknown>` deb qattiq cheklangani TypeScript interface larni to‘g‘ridan-to‘g‘ri qabul qilmaydi (`T extends object` bo‘lishi kerak edi).
- **Foydalanuvchiga ta'siri:** Kod nomuvofiqligi (`BUG-05`).
- **Xavfsizlik yoki biznes xavfi:** Type-safety pasayishi va refactor paytida xato chiqish ehtimoli.
- **Tavsiya etilgan yechim:** `getLocalizedField<T extends object>` qilish va barcha sahifalarda `i18n-helpers.ts` dagi yagona funksiyadan foydalanish.
- **Kerakli o'zgarishlar:** `src/lib/i18n-helpers.ts`, `directions/[slug]/page.tsx`, `tariffs/page.tsx`, `about/page.tsx`.
- **Tuzatish murakkabligi:** Past
- **Tuzatishdan keyingi test:** `tsc --noEmit` va `m1.test.ts` ni ishga tushirish.
- **Kutiladigan natija:** Nollik `as unknown as` castlar va yagona i18n helper manbasi.

---

### `ARCH-03` (`ponytail-audit`) — Dead Code, Ishlatilmaydigan Eksportlar va Ortiqcha Wrapperlar
- **ID:** `ARCH-03`
- **Muammo nomi:** Kod bazasida ishlatilmaydigan funksiyalar, ortiqcha javob aliaslari va bo‘sh wrapperlar
- **Severity:** MEDIUM
- **Ishonchlilik:** CONFIRMED *(Butun `src/` bo‘ylab symbol-search bilan tasdiqlangan)*
- **Fayl manzili:** `src/lib/{rate-limit,sanitize,admin-validators,auth,api-utils,dashboard}.ts`, `src/app/[lang]/tariffs/page.tsx`, `src/app/[lang]/directions/[slug]/page.tsx`, `src/app/api/admin/{settings,team}/route.ts`
- **Qator raqami:** Quyidagi `ponytail-audit` ro‘yxatida aniq qatorlar keltirilgan
- **Muammo tavsifi:** Kodda hech qayerdan chaqirilmaydigan eksportlar, bitta faylni qayta eksport qiluvchi ingichka qatlam va eski test mosligi uchun qo‘shilgan dublikat API javob kalitlari mavjud.
- **Texnik sabab:** Bosqichma-bosqich rivojlantirish davomida eski aliaslar va yordamchilar tozalanmagan.
- **Foydalanuvchiga ta'siri:** Bevosita ta’sirsiz, ammo yangi dasturchini chalg‘itadi (masalan, `toSafeExternalHref` bor deb o‘ylab, aslida chaqirilmagani ko‘rinmaydi).
- **Xavfsizlik yoki biznes xavfi:** Dead code va xavfsizlik illyuziyasi (`toSafeExternalHref`, `resolveSafeImageSrc` yozilgan, lekin ishlatilmagan).
- **Tavsiya etilgan yechim:** Ishlatilmaydigan kodlarni o‘chirish, xavfsizlik helperlarini (`toSafeExternalHref`, `resolveSafeImageSrc`) haqiqiy UI komponentlarga ulash va takroriy helperlarni birlashtirish.
- **Kerakli o'zgarishlar:** Quyidagi ro‘yxat bo‘yicha tozalash.
- **Tuzatish murakkabligi:** Past
- **Tuzatishdan keyingi test:** `tsc --noEmit`, `vitest`, `playwright`.
- **Kutiladigan natija:** Yengil, tushunarli va dead-code siz kod bazasi.

#### `ponytail-audit` Ro‘yxati (Eng katta qisqartirishdan kichigiga):
- `delete:` CRUD route dublikatlarini umumiy handler bilan almashtirish (`POST`/`PUT`/`PATCH`/`DELETE` boilerplate). [src/app/api/admin/{clinics,directions,library,reviews,tariffs,team}/]
- `yagni:` Duplicate local helpers `getLocalizedDocsList` va `getLocalizedStringArray` — delete and import `getLocalizedStringArray` from `@/lib/i18n-helpers`. [src/app/[lang]/directions/[slug]/page.tsx:19-32, src/app/[lang]/tariffs/page.tsx:30-44]
- `yagni:` Thin re-export file `admin-validators.ts` (36 lines, `positiveIntIdSchema` unused anywhere). Merge `*PatchSchema` into `validators.ts` or delete unused `positiveIntIdSchema`. [src/lib/admin-validators.ts:1-36]
- `delete:` Redundant API response aliases: `leadsToday`/`leadsThisMonth`/`counts.team`, `settings` + `...settings`, `team` + `members`, `member` + `teamMember`. Standardize single key per endpoint. [src/lib/dashboard.ts:51-62, src/app/api/admin/settings/route.ts:103-104,224-225, src/app/api/admin/team/route.ts:20,62]
- `delete:` Unused exports `checkRateLimit` (1 caller = self), `formatZodErrors` (make non-exported internal), `isHttpsRequest` (make non-exported internal). [src/lib/rate-limit.ts:53-65, src/lib/api-utils.ts:15-24, src/lib/auth.ts:135-145]
- `shrink:` Wire unused `toSafeExternalHref` & `resolveSafeImageSrc` into components instead of letting them sit dead in `sanitize.ts`, or remove if consolidated. [src/lib/sanitize.ts:118-159]
- `net:` ~900–1,200 lines removable (with CRUD factory + helper deduplication), 0 deps removable (`clsx` va `tailwind-merge` ham keyinchalik `cn()` siz kerakmi — tekshirish lozim).

*(Izoh: `clsx` va `tailwind-merge` hozircha ishlatilishini ham tekshirib chiqish tavsiya etiladi — agar `cn()` helperi ishlatilmayotgan bo‘lsa, ular ham ortiqcha dependency bo‘lishi mumkin.)*

---

## 10. Stability & Production Readiness

### `STAB-01` — Lokal Fayl Yuklash (`public/uploads`) Serverless / Ephemeral Muhitda Fayl Yo‘qotishi va `EROFS` Xatosi
- **ID:** `STAB-01`
- **Muammo nomi:** Media fayllarning lokal `process.cwd()/public/uploads` papkasiga yozilishi
- **Severity:** CRITICAL
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/lib/upload.ts`, `src/app/uploads/[filename]/route.ts`, `src/docs/tz/11_TEXNIK_TALABLAR.md`
- **Qator raqami:** `upload.ts:9,131,143,177`, `uploads/[filename]/route.ts:21-24`, `11_TEXNIK_TALABLAR.md:7,15,17`
- **Muammo tavsifi:** TZ (`11_TEXNIK_TALABLAR.md:15,17`) asosiy hosting sifatida Vercel + Supabase Storage ni belgilagan, biroq kod `UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads')` ga yozadi. Vercel serverless muhitida fayl tizimi read-only (`EROFS`) yoki vaqtinchalik (ephemeral); Docker/VPS redeployda ham alohida persistent volume ulanmasa barcha yuklangan rasmlar va sertifikatlar yo‘qoladi. Shuningdek, hozirda `src/public/uploads/` da E2E testlardan qolgan 12 ta ortiqcha fayl saqlanib turibdi.
- **Texnik sabab:** S3/Supabase Storage adapteri o‘rniga lokal `fs.writeFile` ishlatilgan.
- **Foydalanuvchiga ta'siri:** Admin yuklagan rasm va sertifikatlar deploydan keyin `404` beradi yoki Vercel da yuklash umuman ishlamaydi (`500`).
- **Xavfsizlik yoki biznes xavfi:** Ma’lumot yo‘qotilishi (Data Loss) va production da upload funksiyasining ishdan chiqishi.
- **Tavsiya etilgan yechim:** Storage abstraksiyasi qo‘shish: Vercel/Cloud uchun Supabase Storage / S3 / R2 (`sharp` WebP qayta ishlashdan keyin upload), VPS uchun esa ilova kodidan tashqaridagi persistent katalog (masalan `UPLOAD_DIR` env) + Docker volume + backup. Deploydan oldin `public/uploads` va `dev.db` dagi test qoldiqlarini tozalash.
- **Kerakli o'zgarishlar:** `src/lib/upload.ts`, `src/app/uploads/[filename]/route.ts` (yoki CDN URL).
- **Tuzatish murakkabligi:** O‘rta (1–2 kun)
- **Tuzatishdan keyingi test:** Konteyner/instance restart qilingandan keyin ham yuklangan rasm `200 OK` bilan ochilishini tekshirish.
- **Kutiladigan natija:** Nollik ma’lumot yo‘qotilishi va Vercel/Docker bilan to‘liq moslik.

---

### `STAB-02` — PostgreSQL Migratsiya Fayllari Yo‘qligi va `npm run build` ning Default SQLite Sxemaga Bog‘lanishi
- **ID:** `STAB-02`
- **Muammo nomi:** Production PostgreSQL deploy jarayonining `package.json` va `deployment_guide.md` bilan ziddiyati
- **Severity:** HIGH
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/package.json`, `src/prisma/schema.prisma`, `src/prisma/schema.postgres.prisma`, `src/docs/deployment_guide.md`
- **Qator raqami:** `package.json:7,14-20`, `schema.prisma:5-8`, `schema.postgres.prisma:5-8`, `deployment_guide.md:40-42`
- **Muammo tavsifi:**
  1. Loyihada `src/prisma/migrations/` papkasi umuman yo‘q. `deployment_guide.md:40` esa `npx prisma migrate deploy` buyrug‘ini yozgan.
  2. `package.json:7` dagi `"build": "prisma generate && next build"` default `prisma/schema.prisma` ni (`provider = "sqlite"`) ishlatadi. Production `.env` da `DATABASE_URL="postgresql://..."` bo‘lsa, `npm run build` (`prisma generate`) yoki `prisma migrate deploy` SQLite provider sabab xato beradi!
- **Texnik sabab:** SQLite va PostgreSQL sxemalari ikki faylga bo‘lingan, lekin `build` skripti va `migrations` bunga moslanmagan.
- **Foydalanuvchiga ta'siri:** Saytni serverga joylash (deploy) to‘xtab qoladi.
- **Xavfsizlik yoki biznes xavfi:** Production deployment failure va ma’lumotlar bazasi sxemasi sinxronizatsiyasi buzilishi.
- **Tavsiya etilgan yechim:** Production uchun yagona PostgreSQL sxemasini tanlash (yoki `prisma/migrations` ni PostgreSQL uchun yaratish) va `package.json` da `build:postgres` / `PRISMA_SCHEMA_PATH` ni aniq ajratish, `deployment_guide.md` ni esa real buyruqlar (`npm run db:postgres && ...`) bilan yangilash.
- **Kerakli o'zgarishlar:** `src/package.json`, `src/prisma/`, `src/docs/deployment_guide.md`.
- **Tuzatish murakkabligi:** Past (0.5 kun)
- **Tuzatishdan keyingi test:** Toza PostgreSQL DB ga migratsiya va `npm run build` ning xatosiz o‘tishini tekshirish.
- **Kutiladigan natija:** Takrorlanuvchi, xavfsiz va avtomatlashtirilgan production build/migrate jarayoni.

---

### `STAB-03` — `global-error.tsx` / `admin/error.tsx` Yo‘qligi, Jim `catch {}` va `GET` API larda `try/catch` Yetishmasligi
- **ID:** `STAB-03`
- **Muammo nomi:** DB uzilganda boshqarilmagan exceptionlar va jim xato yutish
- **Severity:** HIGH
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/app/layout.tsx`, `src/app/[lang]/layout.tsx`, `src/app/admin/page.tsx`, `src/lib/site-settings.ts`, `src/app/api/admin/**/route.ts`
- **Qator raqami:** `site-settings.ts:115-117`, `admin/page.tsx:26`, `admin/leads/route.ts:75`, `admin/dashboard/route.ts:13`, `admin/auth/login/route.ts:63`
- **Muammo tavsifi:**
  1. `src/app/global-error.tsx` va `src/app/admin/error.tsx` mavjud emas — `RootLayout` yoki `LangLayout` yoki `AdminDashboardPage` da xato chiqsa Next.js ning standart qo‘pol xato sahifasi ko‘rinadi.
  2. `getSiteSettingsSafe()` `catch { return DEFAULT_SITE_SETTINGS; }` bilan DB xatosini biror joyga loglamasdan yutib yuboradi (nosoz DB ni monitoringda sezish qiyinlashadi).
  3. Barcha admin `GET` API routelari (`leads`, `dashboard`, `settings`, `directions`, `tariffs`, `library`, `reviews`, `clinics`, `team`) va `POST /api/admin/auth/login` Prisma so‘rovini `try/catch` ga olmagan.
- **Texnik sabab:** Xatolarni markazlashtirilgan boshqarish (error boundary & API wrapper) qo‘llanilmagan.
- **Foydalanuvchiga ta'siri:** DB vaqtincha uzilganda JSON o‘rniga HTML 500 qaytadi va admin UI da `res.json()` parse xatosi chiqadi.
- **Xavfsizlik yoki biznes xavfi:** Incidentlarni aniqlash kechikishi va yomon error UX.
- **Tavsiya etilgan yechim:** `src/app/global-error.tsx` va `src/app/admin/error.tsx` qo‘shish; `site-settings.ts` da `console.error` bilan loglash; barcha API GET/POST larni umumiy `try/catch` wrapper ga olish.
- **Kerakli o'zgarishlar:** Yuqoridagi fayllar.
- **Tuzatish murakkabligi:** Past (0.5 kun)
- **Tuzatishdan keyingi test:** DB ulanishini uzib sahifa va API lar clean JSON 503/500 va error boundary berishini tekshirish.
- **Kutiladigan natija:** Barqaror error handling va to‘liq observability.

---

### `STAB-04` — Strukturali Loglash, Graceful Shutdown va Monitoring Yo‘qligi
- **ID:** `STAB-04`
- **Muammo nomi:** Production observability, `SIGTERM` shutdown va request tracing yo‘qligi
- **Severity:** MEDIUM
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/lib/prisma.ts`, `src/app/api/health/route.ts`
- **Qator raqami:** `prisma.ts:1-13`, `health/route.ts:6-27`
- **Muammo tavsifi:** Loyihada faqat `console.error`/`console.info` ishlatiladi; xato tracking (Sentry kabi), strukturali JSON loglar, request correlation ID, shuningdek VPS rejimida `SIGTERM`/`SIGINT` kelganda `prisma.$disconnect()` qiluvchi graceful shutdown hooki yo‘q.
- **Texnik sabab:** MVP/2-variant bosqichida minimal logging bilan cheklanilgan.
- **Foydalanuvchiga ta'siri:** Production xatolarni tezkor tashxislash qiyinlashadi.
- **Xavfsizlik yoki biznes xavfi:** O‘chirish/qayta yoqish paytida ochiq DB connectionlar osilib qolishi va silent incidentlar.
- **Tavsiya etilgan yechim:** Minimal strukturali JSON logger + Sentry (yoki server log collector) qo‘shish; `instrumentation.ts` da graceful shutdown va startup env validation (`AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`) o‘rnatish.
- **Kerakli o'zgarishlar:** `src/instrumentation.ts` (yangi), `src/lib/prisma.ts`.
- **Tuzatish murakkabligi:** Past (0.5–1 kun)
- **Tuzatishdan keyingi test:** `SIGTERM` da jarayon xatosiz to‘xtashini tekshirish.
- **Kutiladigan natija:** Production monitoring va toza server lifecycle.

---

### `STAB-05` — `next lint` Deprecation va `tests/e2e` ning Lint/Typecheck dan Tashqarida Qolishi
- **ID:** `STAB-05`
- **Muammo nomi:** Next.js 16 ga tayyorgarlik va E2E testlar typecheckdan chetlatilgani
- **Severity:** MEDIUM
- **Ishonchlilik:** CONFIRMED
- **Fayl manzili:** `src/package.json`, `src/eslint.config.mjs`, `src/tsconfig.json`
- **Qator raqami:** `package.json:10`, `eslint.config.mjs:14`, `tsconfig.json:26`
- **Muammo tavsifi:** `npm run lint` bajarilganda `` `next lint` is deprecated and will be removed in Next.js 16 `` ogohlantirishi chiqdi. Shuningdek, `tests/e2e/**` ESLint va `tsc --noEmit` dan exclude qilingan.
- **Texnik sabab:** Standart starter konfiguratsiyasi.
- **Foydalanuvchiga ta'siri:** Yo‘q, faqat CI/upgrade xavfi.
- **Xavfsizlik yoki biznes xavfi:** Keyingi Next.js yangilanishida CI `lint` skripti sinib qolishi.
- **Tavsiya etilgan yechim:** `eslint` CLI ga o‘tish (`eslint .`) va `tests/e2e` uchun alohida `tsc -p tests/e2e/tsconfig.json --noEmit` skriptini qo‘shish.
- **Kerakli o'zgarishlar:** `src/package.json`, `src/eslint.config.mjs`.
- **Tuzatish murakkabligi:** Past
- **Tuzatishdan keyingi test:** `npm run lint` va E2E typecheck ni ishga tushirish.
- **Kutiladigan natija:** Kelajakdagi yangilanishlarga tayyor CI.

---

### `STAB-06` — Production Server, PostgreSQL Connection Pool, Backup/Recovery va Reverse Proxy Konfiguratsiyasi
- **ID:** `STAB-06`
- **Muammo nomi:** Haqiqiy infratuzilma (Vercel/VPS, Nginx, Supabase/PostgreSQL pool, backup) tekshirilmagan
- **Severity:** MEDIUM
- **Ishonchlilik:** UNVERIFIED
- **Fayl manzili:** `src/docs/deployment_guide.md`
- **Qator raqami:** `deployment_guide.md:1-61`
- **Muammo tavsifi:** Haqiqiy production server, TLS/SSL sertifikatlari, Nginx `proxy_set_header`, PostgreSQL `pg_dump`/automated backup va serverless connection pooling (`PgBouncer`/`?pgbouncer=true`) bu auditda mavjud emas edi.
- **Texnik sabab:** Muhitga kirish huquqi va deploy qilingan server yo‘qligi.
- **Foydalanuvchiga ta'siri:** Noto‘g‘ri infra sozlamasi tizim ishdan chiqishiga olib kelishi mumkin.
- **Xavfsizlik yoki biznes xavfi:** Backup yo‘qligi tufayli ma’lumotlar yo‘qolishi yoki DB pool to‘lishi.
- **Tavsiya etilgan yechim:** Deploy paytida Section 16 dagi checklist asosida infratuzilmani tekshirish.
- **Kerakli o'zgarishlar:** DevOps / hosting konfiguratsiyasi.
- **Tuzatish murakkabligi:** O‘rta
- **Tuzatishdan keyingi test:** Backup restore testi va SSL Labs / securityheaders.com tekshiruvi.
- **Kutiladigan natija:** Tasdiqlangan production infratuzilma.

---

## 11. Barcha Aniqlangan Muammolar Jadvali

| ID | Muammo nomi (Qisqa) | Kategoriya | Severity | Ishonchlilik | Ustuvorlik | Asosiy fayl | Murakkablik |
|---|---|---|---|---|---|---|---|
| `SEC-01` | `X-Forwarded-For` spoofing (Lockout/Rate-limit bypass & DoS) | Security | CRITICAL | CONFIRMED | **P0** | `src/lib/rate-limit.ts` | O‘rta |
| `STAB-01` | Lokal `public/uploads` serverlessda `EROFS`/ma’lumot yo‘qotishi | Stability | CRITICAL | CONFIRMED | **P0** | `src/lib/upload.ts` | O‘rta |
| `SEC-02` | Turnstile & Telegram productionda fail-open mock rejimi | Security | HIGH | CONFIRMED | **P0** | `src/lib/turnstile.ts` | Past |
| `SEC-03` | In-memory Rate-limit/Lockout multi-instance & OOM xavfi | Security | HIGH | CONFIRMED | **P0** | `src/lib/rate-limit.ts` | O‘rta |
| `BUG-01` | `sanitizePlainText` `&amp;` saqlashi & excerpt so‘z birlashishi | Bug | HIGH | CONFIRMED | **P0** | `src/lib/sanitize.ts` | Past |
| `STAB-02` | `prisma/migrations` yo‘qligi & `build` SQLite ga bog‘liqligi | Stability | HIGH | CONFIRMED | **P0** | `src/package.json` | Past |
| `SEC-04` | JWT 7 kunlik revocation yo‘qligi (logout tokenni o‘chirmaydi) | Security | HIGH | CONFIRMED | **P1** | `src/lib/session-edge.ts` | O‘rta |
| `SEC-05` | HTTP Security Headerlar (`CSP`, `X-Frame-Options`, `HSTS`) yo‘qligi | Security | HIGH | CONFIRMED | **P1** | `src/next.config.ts` | Past |
| `SEC-06` | PDF inline XSS/CSP yo‘qligi & Maps iframe domain allowlist yo‘qligi | Security | HIGH | CONFIRMED | **P1** | `src/app/uploads/[filename]/route.ts` | Past |
| `SEC-07` | `verifyCsrfOrigin` da bo‘sh `Origin` & `X-Forwarded-Host` trust | Security | MEDIUM | POTENTIAL | **P1** | `src/lib/auth.ts` | Past |
| `SEC-10` | Dependency zaifliklari (`npm audit`: 13 ta, `zod`/`postcss`/`vitest`) | Security | HIGH | CONFIRMED | **P1** | `src/package.json` | O‘rta |
| `BUG-02` | PDF sertifikatlar `<Image>` / `ImageLightbox` da sinib qolishi | Bug | HIGH | CONFIRMED | **P1** | `src/components/public/CertificateGallery.tsx` | Past |
| `BUG-03` | Tashqi `https://` rasm URL da Next `<Image>` 500 berishi | Bug | HIGH | CONFIRMED | **P1** | `src/next.config.ts` | Past |
| `BUG-04` | Qayta yuborishda Turnstile eskirishi, 422 yutilishi, rate-limit tartibi | Bug | MEDIUM | CONFIRMED | **P1** | `src/components/forms/LeadForm.tsx` | Past |
| `PERF-01` | `force-dynamic`, `headers()`, nol kesh/ISR & 2x `getSiteSettingsSafe` | Performance | HIGH | CONFIRMED | **P1** | `src/app/layout.tsx` | O‘rta |
| `PERF-02` | `POST /api/leads` Telegram API ni sinxron kutishi (~9.5s bloklash) | Performance | MEDIUM | CONFIRMED | **P1** | `src/app/api/leads/route.ts` | Past |
| `SEO-01` | `NEXT_PUBLIC_SITE_URL` `localhost:3000` fallback xavfi | SEO | HIGH | POTENTIAL | **P1** | `src/lib/seo.ts` | Past |
| `SEO-02` | Bo‘sh `FAQPage` JSON-LD & `twitter:card` meta teglari yo‘qligi | SEO | MEDIUM | CONFIRMED | **P1** | `src/app/[lang]/directions/[slug]/page.tsx` | Past |
| `ARCH-01` | 6 ta Admin API & 8 ta Admin sahifada katta kod dublikatsiyasi | Architecture | HIGH | CONFIRMED | **P1** | `src/app/api/admin/**` | O‘rta |
| `STAB-03` | `global-error.tsx`/`admin/error.tsx` & `GET` `try/catch` yo‘qligi | Stability | HIGH | CONFIRMED | **P1** | `src/lib/site-settings.ts` | Past |
| `SEC-08` | `seed.ts` mavjud admin parolini ustidan yozishi & `COOKIE_SECURE` | Security | MEDIUM | CONFIRMED | **P2** | `src/prisma/seed.ts` | Past |
| `SEC-09` | Login timing oracle & cheklanmagan JSON body hajmi | Security | MEDIUM | CONFIRMED | **P2** | `src/app/api/admin/auth/login/route.ts` | Past |
| `BUG-05` | `TariffsPage` da `excluded` ro‘yxati `ru`/`en`/`ko` da yo‘qolishi | Bug | MEDIUM | CONFIRMED | **P2** | `src/app/[lang]/tariffs/page.tsx` | Juda past |
| `BUG-06` | `ContactPage` `work_hours_*` ni, `Header`/`Footer` `logo` ni olmasligi | Bug | MEDIUM | CONFIRMED | **P2** | `src/app/[lang]/contact/page.tsx` | Past |
| `BUG-07` | `/admin/leads` da pagination yo‘q, debouncesiz qidiruv, PG case-sensitive | Bug | MEDIUM | CONFIRMED | **P2** | `src/app/admin/leads/page.tsx` | Past |
| `BUG-08` | `publishedAt` timezone siljishi, YouTube link, hardcoded selectlar | Bug | LOW | CONFIRMED | **P2** | `src/app/admin/library/page.tsx` | Past |
| `PERF-03` | `NextIntlClientProvider` barcha 332 kalitni clientga yuborishi | Performance | MEDIUM | CONFIRMED | **P2** | `src/app/[lang]/layout.tsx` | Past |
| `PERF-04` | `/uploads/[filename]` faylni RAM ga o‘qishi va `ETag` yo‘qligi | Performance | MEDIUM | CONFIRMED | **P2** | `src/app/uploads/[filename]/route.ts` | Past |
| `PERF-05` | `Library`/`Reviews`/`Directions` barcha qatorlarni JS da filtrlashi | Performance | MEDIUM | CONFIRMED | **P2** | `src/app/[lang]/library/page.tsx` | O‘rta |
| `PERF-06` | Mavjud bo‘lmagan `'Pretendard'` shrifti va Marquee `reduced-motion` | Performance | LOW | CONFIRMED | **P2** | `src/app/globals.css` | Juda past |
| `SEO-03` | `/admin/*` da `noindex` yo‘qligi va `sitemap.ts` `lastModified: now` | SEO | MEDIUM | CONFIRMED | **P2** | `src/app/admin/layout.tsx` | Juda past |
| `SEO-04` | Lokalsiz 404 da `307` redirect hop va `ko` qisqa meta descriptionlar | SEO | MEDIUM | CONFIRMED | **P2** | `src/middleware.ts` | Past |
| `ARCH-02` | Helper dublikatsiyasi (`getLocalizedStringArray`) & `as unknown` cast | Architecture | MEDIUM | CONFIRMED | **P2** | `src/lib/i18n-helpers.ts` | Past |
| `ARCH-03` | `ponytail-audit`: dead code, ishlatilmagan eksportlar & aliaslar | Architecture | MEDIUM | CONFIRMED | **P2** | `src/lib/admin-validators.ts` | Past |
| `STAB-04` | Strukturali logging, Sentry & graceful shutdown yo‘qligi | Stability | MEDIUM | CONFIRMED | **P2** | `src/lib/prisma.ts` | Past |
| `STAB-05` | `next lint` deprecation & `tests/e2e` lint/typecheckdan chetda | Stability | MEDIUM | CONFIRMED | **P2** | `src/package.json` | Past |
| `BUG-09` | `TurnstileWidget` `onerror` yo‘qligi & desktop/mobile switcher farqi | Bug | LOW | CONFIRMED | **P3** | `src/components/forms/TurnstileWidget.tsx` | Past |
| `SEO-05` | Heading ierarxiyasi (`H2` siz `H3`) va Marquee dublikat `alt` | SEO | LOW | CONFIRMED | **P3** | `src/components/public/TreatmentFinder.tsx` | Juda past |
| `PERF-07` | Jonli Core Web Vitals (`LCP`, `INP`, `CLS`, `TTFB`) o‘lchovi | Performance | LOW | UNVERIFIED | **Info** | `N/A` | Past |
| `SEO-06` | Jonli domen crawl (`firecrawl-seo-audit`) & Search Console | SEO | LOW | UNVERIFIED | **Info** | `N/A` | Past |
| `STAB-06` | Production DB pool, backup/recovery va SSL/Nginx konfiguratsiyasi | Stability | MEDIUM | UNVERIFIED | **Info** | `src/docs/deployment_guide.md` | O‘rta |

---

## 12. Har Bir Muammoning Batafsil Yechimi va Kod Namunalar

### 12.1. Xavfsizlik Yechimlari (`SEC-01` – `SEC-10`)
- **`SEC-01` & `SEC-03` (IP + Distributed Rate Limit & Lockout):**
  1. `src/lib/rate-limit.ts` da `getClientIp()` faqat ishonchli proxy headerini (`cf-connecting-ip`, `x-vercel-forwarded-for` oxirgi elementi, yoki `TRUST_PROXY=true` bo‘lsa `x-real-ip`) olsin.
  2. `checkLoginLockout(email, ip)` ga `email:${normalizedEmail}` bo‘yicha ham hisoblagich qo‘shing (`10 marta xato / 15 daq`), shunda IP almashtirilsa ham bitta admin akkauntga brute-force to‘xtaydi.
  3. Production uchun Redis (Upstash) adapterini ulang; local fallback `Map` da esa `if (active.length === 0) store.delete(key)` va maksimal hajm (`10_000`) cheklovini qo‘ying.
- **`SEC-02` (Fail-Closed Production Env):**
  ```ts
  // src/lib/turnstile.ts va src/lib/telegram.ts uchun tavsiya:
  const isProdRuntime = process.env.NODE_ENV === 'production' && process.env.ALLOW_DEV_MOCKS !== 'true';
  if (!hasRealSecret) {
    if (isProdRuntime) {
      console.error('[SECURITY] TURNSTILE_SECRET_KEY is missing in production!');
      return { ok: false, reason: 'turnstile_not_configured' };
    }
    // faqat dev/test mock
  }
  ```
  `telegram.ts` da `mocked: true` qaytganda bazaga `telegramSent: false` yozilsin (yoki haqiqiy yuborilgandagina `true`).
- **`SEC-04` (JWT Session Revocation):** `AdminUser` ga `tokenVersion Int @default(1)` maydonini qo‘shing. `signSessionEdge` token ichiga `tv: user.tokenVersion` yozadi; `requireAdminSession` DB (yoki qisqa TTL kesh) bilan `tv` mosligini tekshiradi. Logout yoki parol o‘zgartirishda `tokenVersion`ni oshiring va `SESSION_MAX_AGE_SEC` ni `60 * 60 * 12` (12 soat) ga tushiring.
- **`SEC-05` (Security Headers — `src/next.config.ts`):**
  ```ts
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        source: '/admin/:path*',
        headers: [{ key: 'X-Frame-Options', value: 'DENY' }],
      },
    ];
  }
  ```
- **`SEC-06` (PDF & Maps Embed):**
  - `src/app/uploads/[filename]/route.ts` da `.pdf` uchun: `'Content-Security-Policy': "sandbox; default-src 'none'"` va `'Content-Disposition': \`inline; filename="\${safeName}"\`` (yoki `attachment`) qo‘shing.
  - `src/lib/api-utils.ts:84` (`extractSafeGoogleMapsEmbed`): faqat `parsed.hostname === 'www.google.com' || parsed.hostname === 'maps.google.com'` va `parsed.pathname.startsWith('/maps')` ga ruxsat bering.
- **`SEC-07` (`verifyCsrfOrigin`):** Production mutatsiyalarda `!sourceHeader` bo‘lsa `secFetchSite === 'same-origin'` bo‘lmaguncha rad etish (`false`); `x-forwarded-host` ni faqat `TRUST_PROXY === 'true'` da qabul qilish.
- **`SEC-08` (`seed.ts` & `COOKIE_SECURE`):** `seed.ts:1243` da `update: { name: 'KMB Administrator' }` qoldirib, `passwordHash` ni update qismidan olib tashlang; `session-edge.ts:18` da min uzunlikni `32` ga ko‘taring.
- **`SEC-09` (Timing Oracle & Body Size):** `login/route.ts` da foydalanuvchi topilmasa ham `const DUMMY_HASH = '$2b$10$CwTycUXWue0Thq9StjUM0uJ8z3e4C5sM9o5kJ7W0w1e2r3t4y5u6a'; await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);` ishlating.
- **`SEC-10` (Dependencies):** `zod`, `next`, `vitest`, `prisma` ni alohida update bosqichida xavfsiz patch versiyalarga ko‘taring.

### 12.2. Bug Yechimlari (`BUG-01` – `BUG-09`)
- **`BUG-01` (`sanitize.ts`):** DBga yoziladigan oddiy matn uchun HTML-encoding qilmaydigan `normalizePlainText` (`text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim()`), HTMLdan excerpt yasash uchun esa `htmlToPlainText(html)` (avval blok teglar oxiriga bo‘shliq qo‘yib, so‘ng teglarni olib tashlab `&amp;`/`&lt;`/`&nbsp;` larni decode qilish) yozing.
- **`BUG-02` (`CertificateGallery.tsx`):** `const isPdf = cert.url.toLowerCase().endsWith('.pdf');` bo‘lsa `<a href={cert.url} target="_blank" rel="noopener noreferrer">` ichida `FileText` PDF ikonkasi bilan ko‘rsating, `Image` va `ImageLightbox` ga faqat rasmlarni yuboring.
- **`BUG-03` (Tashqi rasmlar):** Validatorlarda rasm URL larini faqat `/images/`, `/uploads/` yoki ruxsat etilgan Storage domeniga cheklang (yoki tashqi rasmlar uchun alohida `SafeImage` komponenti `unoptimized` prop bilan foydalaning).
- **`BUG-04` (`LeadForm.tsx` / `B2BPartnerForm.tsx` / `leads/route.ts`):** `resetForm` chaqirilganda `setTurnstileToken('')` va `<TurnstileWidget key={turnstileKey} ... />` bilan widgetni yangilang; `leads/route.ts` da Zod validatsiyasini `checkLeadRateLimit` dan oldin bajaring; frontendda 422 javobidagi xatoni ko‘rsating.
- **`BUG-05` (`tariffs/page.tsx`):** 94–102-qatorlardagi maxsus `rawExcludedCurrent === '[]'` cheklovini olib tashlab to‘g‘ridan-to‘g‘ri `getLocalizedStringArray(tariff, 'excluded', lang)` ishlating.
- **`BUG-06` (`contact/page.tsx` & `Header.tsx`):** `ContactPage` da `getLocalizedField(settings, 'work_hours', lang)` ko‘rsating; `Header` ga `LangLayout` dan `logo={settings.logo}` uzating.
- **`BUG-07` (`admin/leads/page.tsx` & API):** `page` state + pagination tugmalari, `300ms` debounce va `AbortController` qo‘shing.
- **`BUG-08` (`admin/library` & `reviews` & `clinics`):** `datetime-local` ni local vaqtga formatlovchi helper yozing; `ArticleDetailPage` da `https://www.youtube.com/watch?v=${extractYouTubeId(article.youtubeUrl)}` ishlating; `reviews`/`clinics` admin modalida yo‘nalishlarni `/api/admin/directions` dan yuklang.
- **`BUG-09` (`TurnstileWidget.tsx` & Switcher):** `script.onerror` qo‘shing va til almashtirish mantiqini birxillashtiring.

### 12.3. Performance, SEO, Architecture & Stability Yechimlari
- **`PERF-01` & `PERF-02`:** `React.cache` + `unstable_cache` + ISR (`revalidate = 300`) + admin mutatsiyalarida `revalidateTag(...)`; `POST /api/leads` da `after(() => sendLeadTelegramNotification(createdLead))`.
- **`PERF-03` – `PERF-06`:** `NextIntlClientProvider` ga faqat client namespace larni uzatish (`pick(messages, [...])`); `Library`/`Reviews` ni server-side pagination ga o‘tkazish; `globals.css` dan `'Pretendard'` ni olib tashlash va `prefers-reduced-motion` qo‘shish.
- **`SEO-01` – `SEO-05`:** `getSiteBaseUrl()` tekshiruvi, shartli `FAQPage` (`faqs.length > 0`), `twitter` metadata, `admin/layout.tsx` da `robots: { index: false, follow: false }`, `sitemap.ts` da statik sana, `TreatmentFinder`/`Footer`/`Marquee` semantikasi.
- **`ARCH-01` – `ARCH-03`:** Umumiy `createAdminCrudRoute` factory, `useLeadSubmit` hooki, `getLocalizedField<T extends object>`, dead code tozalash.
- **`STAB-01` – `STAB-05`:** Supabase Storage / S3 / persistent volume adapteri; PostgreSQL `prisma/migrations` yaratish va `package.json` `build` skriptini tuzatish; `global-error.tsx`, `admin/error.tsx` va API `try/catch`; `instrumentation.ts` graceful shutdown; `eslint` CLI migratsiyasi.

---

## 13. P0–P3 Bo‘yicha Tuzatish Rejasi

| Bosqich | Muddat (Taxminiy) | Kiritilgan Topilmalar | Maqsad va Kutilayotgan Foyda |
|---|---|---|---|
| **P0 (Bloker — Deploydan oldin majburiy)** | 2–3 kun | `SEC-01`, `SEC-02`, `SEC-03`, `BUG-01`, `STAB-01`, `STAB-02` | Brute-force/DoS yopiladi, Turnstile/Telegram productionda ishonchli ishlaydi, fayl yuklash va PostgreSQL migratsiya barqarorlashadi, `&amp;` matn buzilishi tuzatiladi. |
| **P1 (Yuqori xavf — Launch haftasida)** | 3–4 kun | `SEC-04`, `SEC-05`, `SEC-06`, `SEC-07`, `SEC-10`, `BUG-02`, `BUG-03`, `BUG-04`, `PERF-01`, `PERF-02`, `SEO-01`, `SEO-02`, `ARCH-01`, `STAB-03` | JWT revocation, Security Headerlar, PDF sandbox, ISR kesh (`TTFB` tezlashishi), non-blocking Telegram (`<300ms` ariza javobi), PDF/tashqi rasm 500 xatolarini bartaraf etish. |
| **P2 (Barqarorlik va Tezlik)** | 2–3 kun | `SEC-08`, `SEC-09`, `BUG-05`–`BUG-08`, `PERF-03`–`PERF-06`, `SEO-03`, `SEO-04`, `ARCH-02`, `ARCH-03`, `STAB-04`, `STAB-05` | Admin leads pagination, timezone tuzatish, client bundle/i18n yengillashtirish, server-side catalog pagination, logging & `noindex`. |
| **P3 (Polirovka)** | 0.5–1 kun | `BUG-09`, `SEO-05` | Turnstile `onerror` UX, heading ierarxiyasi, `Marquee` a11y. |

---

## 14. Quick Wins — Tez Amalga Oshiriladigan Yaxshilanishlar (1 soatdan kam har biri)

1. **`admin/layout.tsx` ga `noindex, nofollow` qo‘shish (`SEO-03`)** — 5 daqiqa.
2. **`directions/[slug]/page.tsx` da `faqs.length > 0` bo‘lgandagina `FAQPage` JSON-LD chiqarish (`SEO-02`)** — 5 daqiqa.
3. **`tariffs/page.tsx` da `excluded` fallback shartini tuzatish (`BUG-05`)** — 10 daqiqa.
4. **`seo.ts` ga `twitter: { card: 'summary_large_image' }` qo‘shish (`SEO-02`)** — 10 daqiqa.
5. **`seed.ts` da mavjud admin parolini ustidan yozishni (`update`) olib tashlash (`SEC-08`)** — 10 daqiqa.
6. **`next.config.ts` ga `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` headerlarini qo‘shish (`SEC-05`)** — 20 daqiqa.
7. **`CertificateGallery.tsx` da `.pdf` sertifikatlar uchun `<Image>` o‘rniga PDF ochish kartochkasi qo‘yish (`BUG-02`)** — 30 daqiqa.
8. **`contact/page.tsx` da `settings.work_hours_*` ni ulash va `extractSafeGoogleMapsEmbed` ga Google Maps domain tekshiruvini qo‘shish (`BUG-06`, `SEC-06`)** — 30 daqiqa.
9. **`globals.css` dan mavjud bo‘lmagan `'Pretendard'` ni tozalash va `prefers-reduced-motion` qo‘shish (`PERF-06`)** — 15 daqiqa.

---

## 15. Regression va Testing Rejasi

1. **Unit & Integration Testlar (`Vitest`):**
   - `m1.test.ts` ga qo‘shish: `htmlToPlainText` (`&`, `<`, `>`, `<p>...</p><p>...</p>`), `extractSafeGoogleMapsEmbed` (evil URL rad etilishi), `toSafeExternalHref` komponent integratsiyasi.
   - `m2.test.ts` ga qo‘shish: `X-Forwarded-For` spoofing bilan brute-force va rate-limit testlari, email-level lockout testi, JWT `tokenVersion` logoutdan keyin `401` qaytarishi, invalid payloadda rate-limit sarflanmasligi, `/uploads/*.pdf` javobida `Content-Security-Policy: sandbox` tekshiruvi, `/api/leads` da Telegram sekinlashganda `<500ms` da `201` qaytishi.
2. **E2E Testlar (`Playwright`):**
   - Barcha mavjud `tier1`–`tier4` E2E testlarni (alohida test DB bilan!) qayta yuritish.
   - Qo‘shimcha E2E: Ketma-ket 2 marta lead yuborish (5s resetdan keyin Turnstile qayta ishlashi), PDF sertifikat yuklab `/uz/about` da sinmasligini tekshirish, `/admin/leads` da 26+ arizada pagination ishlashi, `/admin/login` da `noindex` meta borligi.
3. **Sifat va Xavfsizlik Darvozalari:**
   - `npm run typecheck`, `npm run lint` (yoki `eslint .`), `npx tsc -p tests/e2e/tsconfig.json --noEmit`.
   - `npm audit --omit=dev` (0 critical/high runtime zaiflik).
   - `npm run build` (PostgreSQL sxemasi bilan to‘liq production build).
   - Staging muhitda **Chrome DevTools trace / Lighthouse** va **Firecrawl SEO crawl** (`PERF-07` va `SEO-06` ni yopish uchun).

---

## 16. Production Deploymentdan Oldingi Checklist

- [ ] **P0 Tuzatishlar:** `SEC-01`, `SEC-02`, `SEC-03`, `BUG-01`, `STAB-01`, `STAB-02` to‘liq bajarilgan va testdan o‘tgan.
- [ ] **Environment Variables:**
  - [ ] `AUTH_SECRET` kamida 32+ belgili kriptografik tasodifiy qiymat (`openssl rand -base64 32`).
  - [ ] `COOKIE_SECURE="true"` va majburiy HTTPS (SSL/TLS).
  - [ ] `NEXT_PUBLIC_SITE_URL="https://..."` haqiqiy domen (oxirgi `/` siz).
  - [ ] `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` to‘ldirilgan va `TELEGRAM_MODE` olib tashlangan (live rejim).
  - [ ] `NEXT_PUBLIC_TURNSTILE_SITE_KEY` va `TURNSTILE_SECRET_KEY` real Cloudflare kalitlari bilan to‘ldirilgan.
  - [ ] `DATABASE_URL` PostgreSQL (kerak bo‘lsa connection pooling parametrlari bilan).
- [ ] **Ma’lumotlar bazasi va Fayllar:**
  - [ ] PostgreSQL `prisma/migrations` yaratilgan va muvaffaqiyatli qo‘llanilgan.
  - [ ] `dev.db` / `public/uploads/` dagi barcha E2E test arizalari (37 ta test lead) va test fayllari (12 ta upload) productionga ko‘chirilmagan.
  - [ ] Default admin paroli (`AdminKmb2026!`) kuchli noyob parolga almashtirilgan.
  - [ ] Yuklangan fayllar uchun persistent Object Storage (Supabase Storage / S3) yoki backup qilinadigan Docker/VPS volume ulangan.
  - [ ] Kunlik avtomatik PostgreSQL backup (`pg_dump`) va tiklash (restore) sinovi sozlangan.
- [ ] **Infra & SEO:**
  - [ ] Reverse proxy (Nginx/Cloudflare) haqiqiy client IP ni (`CF-Connecting-IP` / `X-Real-IP`) to‘g‘ri uzatadi va tashqi soxta `X-Forwarded-For` ni qirqadi.
  - [ ] Security headerlar (`CSP`, `X-Frame-Options`, `HSTS`, `nosniff`) javoblarda mavjud.
  - [ ] `/robots.txt`, `/sitemap.xml`, `/api/health` (`200 OK`) va Telegram preview (`og:image`) jonli domenda tekshirilgan.
  - [ ] Google Search Console, Naver Search Advisor va Yandex Webmaster ulangan; Lighthouse Mobile >= 85, Desktop >= 90 tasdiqlangan.

---

## 17. Tekshirilmagan Qismlar va Audit Cheklovlari

Quyidagi tekshiruvlar **audit cheklovlari** (source code, DB, konfiguratsiya va kutubxonalarga tegmaslik hamda jonli server/tashqi API kalitlari yo‘qligi) sababli bajarilmadi:

1. **Jonli Serverda `vitest` M2 Testlari (`tests/unit/m2.test.ts`) va Playwright E2E Testlari (`tests/e2e/`):** Ushbu testlar `src/prisma/dev.db` hamda `src/public/uploads/` ga yozuv kiritadi va o‘chiradi. Bazani va fayllarni o‘zgartirmaslik qoidasi tufayli faqat read-only `tests/unit/m1.test.ts` (18/18 passed) ishga tushirildi; `m2.test.ts` va `tier1–tier4` E2E testlari statik ko‘rib chiqildi.
2. **Production `next build` va Bundle Analyzer:** `npm run build` `.next/` papkasini qayta yozishi va `prisma generate` bajarishi sababli ishga tushirilmadi (`src/.next/BUILD_ID` mavjud emas). Shu sabab JS bundle KB hajmlari aniq o‘lchanmadi.
3. **Jonli Core Web Vitals (`web-perf`) va Chrome DevTools Trace (`PERF-07`):** Live/staging URL berilmagani va server ko‘tarilmagani sababli real `LCP`, `INP`, `CLS`, `TTFB`, `FCP` va network waterfall o‘lchovlari olinmadi.
4. **Jonli Firecrawl SEO Crawl & SERP Tahlili (`firecrawl-seo-audit`, `SEO-06`):** `FIRECRAWL_API_KEY` va deployed domen mavjud emasligi sababli jonli crawl bajarilmadi.
5. **Hosting, Nginx, Cloudflare, PostgreSQL Connection Pool va Backup (`STAB-06`):** Production infratuzilma fayllari (masalan `nginx.conf`, `Dockerfile`, Terraform, Vercel dashboard sozlamalari) repozitoriyda mavjud emasligi sababli ko‘rilmadi.
