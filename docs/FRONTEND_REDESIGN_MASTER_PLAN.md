# KMB Frontend Redesign — Master Plan (Audit + Implementation Blueprint)

**Loyiha:** K-Travel Agency | Korea Medical Bridge (KMB)
**Hujjat turi:** Read-only frontend audit + redesign master plan (implementatsiya hali boshlanmagan)
**Hujjat holati:** read-only audit yakunlangan, implementatsiya **boshlanmagan**
**Repo:** `D:\Web-site\src` (git repo, branch `main`; audit boshlanganda `git status --short` bo'sh edi — saqlanishi kerak bo'lgan uncommitted o'zgarish yo'q edi)
**Referens:** TheGem "Dental Care" demo (`https://codex-themes.com/thegem/sites/dental-care/`)
**Hujjat tili:** o'zbek (lotin). Texnik identifikatorlar, fayl yo'llari va kod — ingliz tilida, o'zgartirilmasdan.

> **Muhim cheklov (o'qishdan oldin):** Bu hujjat **faqat audit va reja**. Unda hech qanday kod o'zgartirilmagan, hech qanday `.tsx`, `.ts`, `.css`, `.json`, Prisma sxema/migratsiya, API route, konfiguratsiya, paket yoki `.env` fayl tegilmagan. Yagona yaratilgan fayl — shu hujjatning o'zi. Bu reja boshqa (implementatsiya) modeli — masalan Claude Sonnet 5.5 — bosqichma-bosqich, nazorat ostida amalga oshirishi uchun yozilgan.

## 0. Dalil teglari (Evidence legend)

Hujjat bo'ylab har bir da'vo quyidagi teglardan biri bilan belgilanadi. Bu — "tekshirilgan fakt" bilan "taxmin"ni aralashtirib yubormaslik uchun qat'iy qoida.

| Teg | Ma'nosi | Qanday dalillangan |
|---|---|---|
| **[F]** Tasdiqlangan fakt | Kodda yoki arxiv HTML da bevosita ko'rilgan narsa | Fayl yo'li + qator/klass nomi ko'rsatiladi |
| **[D]** Dizayn kuzatuvi | Arxiv sahifasining tuzilishi/matn ierarxiyasidan olingan kuzatuv | Arxiv fayl nomi ko'rsatiladi, o'lchov emas — tuzilma |
| **[T]** Tavsiya | Redesign uchun taklif qilinayotgan qaror | Muallif qarori, majburiy emas |
| **[Fz]** Faraz | Tekshirilmagan, lekin asosli taxmin | "Tekshirish kerak" deb belgilanadi |
| **[?]** Qo'shimcha tekshiruv talab | Hozirgi muhitda o'lchab/ko'rish mumkin bo'lmagan narsa | Hech qanday raqam o'ylab topilmaydi |

**Ko'lam chegarasi:** bu hujjatdagi `104px` (header) va `1265px` (konteyner) qiymatlari — **referens hujjatlaridagi da'volar**, arxiv HTML dan tasdiqlanmagan (`3.4` bo'lim). Ular **KMB uchun ishlatilmaydi**; KMB o'z shkalasini `6-bo'lim` va `10-bo'lim` da belgilaydi.

### 0.1. Hujjatdan qanday foydalanish (implementatsiya modeli uchun)

| Qadam | Bo'lim | Nima olinadi |
|---|---|---|
| 1 | `1`–`4` | Kontekst: nima bor, nima yetishmaydi, referensdan nima olinadi |
| 2 | `5`–`6` | Qarorlar: vizual yo'nalish va **barcha tokenlar** (yagona haqiqat manbai) |
| 3 | `7`–`9` | Har sahifa va komponentning aniq spetsifikatsiyasi + fayl tuzilmasi |
| 4 | `10`–`14` | Responsive, motion, a11y/SEO, perf, 4 til — cheklovlar |
| 5 | `15` + `19` | Bajarish tartibi: bosqichlar va **vazifa jadvallari** (M1.1 … M6.7) |
| 6 | `16`–`18` | Risklar, qabul mezonlari, ustuvorlik |

**Oltin qoida:** agar biror qiymat `6-bo'lim` da bo'lmasa — uni **o'ylab topmang**; `[?]` deb belgilang va so'rang.

---

## 1. Executive Summary

### 1.1. Bir qarashda

| Savol | Javob |
|---|---|
| KMB frontendi hozir qanday? | Funksional, TZ ga mos, 4 tilli, ammo **dizayn tizimi yo'q**: ranglar inline hex, sarlavha bloklari 8 sahifada bir xil gradient, kartochkalar sahifalar ichida qayta yozilgan |
| Referens nima beradi? | **Tuzilma va ritm**: katta tipografika (display 80px gacha), 2 ta CTA (`MAKE AN APPOINMENT` + telefon), hero'dan keyingi "services strip", filtrli katalog, footer'da ish vaqti/aloqa ustunlari, `Plus Jakarta Sans` |
| Nima nusxalanmaydi? | Lorem ipsum kontent, dental mavzu, WordPress/Elementor texnologiyasi, 46 sahifali menyu tuzilmasi, "Book Online" kabi funksiyasiz tugmalar |
| Eng katta texnik qarz | Tokenlar yo'qligi (`globals.css` — 47 qator), komponent qayta ishlatilmasligi (Direction/Tariff/Clinic/Review/Article kartochkalari 5+ joyda inline), modal va mobil menyuda fokus boshqaruvi yo'q, `prefers-reduced-motion` yo'q |
| Redesign hajmi | 6 bosqich, ≈45 ta yangi fayl, ≈28 ta mavjud fayl o'zgaradi (23 majburiy + 5 ixtiyoriy); DB sxemasi, API va admin **o'zgarmaydi** |
| Eng katta risk | E2E testlar (`src/tests/e2e/**`) `data-testid`, `name=` atributlari va matn bo'yicha locatorlarga tayanadi — redesign ularni buzmasligi shart |

### 1.2. Uchta asosiy xulosa

1. **[F] Redesign "yangi sayt" emas — "tizimlashtirish" loyihasi.** KMB ning barcha sahifalari mazmunan tayyor (`src/app/[lang]/**`, 13 ta marshrut), DB modellari (9 ta) va API lar ishlaydi. Muammo — vizual qatlamning **takrorlanuvchanligi va tokenlashtirilmagani**. Shuning uchun reja "dizayn tizimi → global layout → sahifalar → ichki shablonlar → formalar → QA" tartibida qurilgan.
2. **[F] Referens aynan "katalog + ishonch" naqshini ko'rsatadi, va KMB ning biznes mantiqi shunga mos.** Referens bosh sahifasi ketma-ketligi: `hero (ichida 2,325+ / "Since 2008" raqamlari) → xizmatlar strip → filtrli shifokorlar katalogi → "years of experience" blok → sharhlar → CTA → FAQ akkordeon → blog → aloqa strip` **[D]**. KMB da bu ketma-ketlikning aksariyati bor, lekin **raqamli ishonch dalillari bosh sahifada umuman yo'q** (faqat `about` da) va **FAQ bosh sahifada yo'q** (faqat `directions/[slug]` da) **[F]** — bu ikki bo'shliq konversiyaga bevosita ta'sir qiladi.
3. **[T] Redesignning yagona "memorable" elementi — "Bemor yo'li" (Patient Journey) chizig'i.** Referensdan farqli o'laroq (u stomatologiya klinikasi), KMB — **transchegaraviy koordinator**: vizalar, aeroport, tarjimon, klinika. Shuning uchun brend elementi sifatida gradient hero emas, **5 qadamli vertikal "yo'l"** (hozir `home` da mavjud, lekin bezaksiz) tanlanadi. Qolgan hamma narsa shu elementga xizmat qiladi (frontend-design tamoyili: "spend your boldness in one place").

### 1.3. Nima o'zgarmaydi (qat'iy)

| Narsa | Sabab |
|---|---|
| Prisma sxemasi, migratsiyalar, `prisma/seed.ts` | Ma'lumot modeli audit doirasidan tashqarida |
| `src/app/api/**`, `src/middleware.ts`, `src/lib/*` | Biznes mantiq va xavfsizlik qatlami |
| `src/messages/{uz,ru,en,ko}.json` ning mavjud kalitlari | Tarjima fayllari — alohida workflow; faqat **qo'shish** mumkin (yangi kalitlar ro'yxati 14-bo'limda) |
| `data-testid` va `name=` atributlari | `src/tests/e2e/helpers/locators.ts` shularga tayanadi |
| Admin CMS (`src/app/admin/**`, `src/components/admin/**`) | Alohida dizayn tizimi; faqat primitivlar (tugma/input tokenlari) umumiy bo'ladi |
| URL tuzilmasi (`/[lang]/directions/[slug]` va h.k.) | SEO, `sitemap.ts`, hreflang |

---

## 2. Mavjud KMB frontend auditi

### 2.1. Texnologik qatlam (tasdiqlangan)

| Qatlam | Texnologiya | Dalil |
|---|---|---|
| Framework | Next.js `^15.5.x` App Router, React `^19.1.0`, TypeScript `~5.9.3` (strict) | **[F]** `package.json` |
| Styling | Tailwind CSS `^4.3.5` (`@tailwindcss/postcss`), `@tailwindcss/typography` | **[F]** `package.json`, `postcss.config.mjs` |
| Ikonkalar | `lucide-react ^1.80.0` (inline SVG, tree-shake) | **[F]** `package.json` |
| i18n | `next-intl ^4.16.2`, `localePrefix: 'always'`, cookie `NEXT_LOCALE` | **[F]** `src/i18n/routing.ts`, `src/i18n/request.ts` |
| Ma'lumot | Prisma `^6.19.3` (SQLite lokal, `schema.postgres.prisma` production) | **[F]** `prisma/schema.prisma` |
| Fontlar | `next/font/google`: `Inter` (latin+cyrillic), `Noto_Sans_KR` (`preload: false`) | **[F]** `src/app/layout.tsx` |
| Rasm | `next/image`, `formats: ['image/webp']`, `sharp` optimizatsiya | **[F]** `next.config.ts`, `src/lib/upload.ts` |
| Testlar | Vitest (unit), Playwright (e2e, tier1–tier4) | **[F]** `vitest.config.ts`, `tests/e2e/playwright.config.ts` |

### 2.2. Marshrutlar xaritasi

| Marshrut | Fayl | Dinamik ma'lumot | Hozirgi hero |
|---|---|---|---|
| `/[lang]` | `src/app/[lang]/page.tsx` (593 qator) | Direction, Tariff (3), Clinic, Review (3), Article (3) | gradient + `hero-bg.webp` |
| `/[lang]/directions` | `directions/page.tsx` (125) | Direction ro'yxati | gradient |
| `/[lang]/directions/[slug]` | `directions/[slug]/page.tsx` (352) | Direction + Clinics | cover rasm |
| `/[lang]/tariffs` | `tariffs/page.tsx` (209) | Tariff ro'yxati | gradient |
| `/[lang]/library` | `library/page.tsx` (105) | Article ro'yxati | gradient |
| `/[lang]/library/[slug]` | `library/[slug]/page.tsx` (291) | Article | cover rasm |
| `/[lang]/reviews` | `reviews/page.tsx` (116) | Review ro'yxati | gradient |
| `/[lang]/about` | `about/page.tsx` (253) | SiteSetting, CertificateGallery, TeamMember | gradient |
| `/[lang]/partners` | `partners/page.tsx` (204) | Clinic, SiteSetting | gradient |
| `/[lang]/contact` | `contact/page.tsx` (245) | SiteSetting | gradient |
| `/[lang]/privacy` | `privacy/page.tsx` (75) | — | gradient |
| `error.tsx`, `not-found.tsx`, `[...rest]/page.tsx` | shu papkada | — | gradient |

**[F]** Barcha ommaviy sahifalar `export const dynamic = 'force-dynamic'` bilan ishlaydi va `getSiteSettingsSafe()` ni chaqiradi (audit `PERF-01` bilan mos).

### 2.3. Komponentlar inventari

| Komponent | Fayl | Turi | Qayta ishlatilishi | Muammo |
|---|---|---|---|---|
| `Header` | `components/layout/Header.tsx` | client | global | inline hex, 7 nav element (partners yo'q), drawer ochilganda desktop nav **unmount** bo'ladi |
| `Footer` | `components/layout/Footer.tsx` | server | global | `h3` lar `h2` siz (audit `SEO-05`) |
| `FloatingWidget` | `components/layout/FloatingWidget.tsx` | client | global | Esc/outside-click bor, fokus qaytarish yo'q |
| `LanguageSwitcher` | `components/layout/LanguageSwitcher.tsx` | client | header | desktop variant `window.location.assign` — to'liq reload |
| `HtmlLangSync` | `components/layout/HtmlLangSync.tsx` | client | global | `<html lang>` ni effect bilan sinxronlaydi |
| `LeadForm` | `components/forms/LeadForm.tsx` (585) | client | 4 sahifa + modal | 2-bosqichli, honeypot, Turnstile, inline hex |
| `LeadModal` + `LeadModalContext` | `components/forms/*` | client | global | fokus trap yo'q, scroll lock yo'q |
| `TurnstileWidget` | `components/forms/TurnstileWidget.tsx` | client | formalar | script xatosini qayta ishlamaydi (audit `BUG-09`) |
| `HomeHeroActions` | `components/public/HomeHeroActions.tsx` | client | home | CTA tugmalari |
| `TreatmentFinder` | `components/public/TreatmentFinder.tsx` | client | home | birinchi `<select>` = direction (E2E shartnomasi) |
| `ClinicsMarquee` | `components/public/ClinicsMarquee.tsx` | server | home | ikki nusxa track, `aria-hidden` yo'q, infinite loop |
| `OpenModalButton` | `components/public/OpenModalButton.tsx` | client | 6+ joy | modal trigger |
| `ReviewsCatalog` | `components/public/ReviewsCatalog.tsx` (360) | client | reviews | filtrlar, load-more, lightbox |
| `LibraryCatalog` | `components/public/LibraryCatalog.tsx` | client | library | qidiruv + kategoriya + sahifalash |
| `FaqAccordion` | `components/public/FaqAccordion.tsx` | client | direction detail | `aria-expanded`/`aria-controls` to'g'ri |
| `CertificateGallery` | `components/public/CertificateGallery.tsx` | client | about | `data-testid="certificate-thumb"` |
| `ImageLightbox` | `components/public/ImageLightbox.tsx` | client | reviews, about | `z-[1200]`, native `<img>` |
| `B2BPartnerForm` | `components/public/B2BPartnerForm.tsx` (346) | client | partners | `LeadForm` bilan ~60% mantiq dublikat |

**[F]** `Direction`, `Tariff`, `Clinic`, `Review`, `Article` **kartochkalari uchun alohida komponent yo'q** — ular `app/[lang]/**/page.tsx` fayllari ichida inline JSX sifatida 5+ joyda takrorlanadi.

### 2.4. Dizayn qatlamining hozirgi holati (dalil bilan)

| Muammo | Dalil | Ta'sir |
|---|---|---|
| **Token tizimi deyarli yo'q** | `src/app/globals.css` faqat 47 qator; `@theme inline` da 8 ta rang (`#1D4ED8`, `#0284C7`, `#059669`, `#047857`, `#F0F9FF`, `#1E293B`, `#64748B`, `#FEF9C3`) | **[F]** Yangi rang/spacing qo'shish har doim hex qidirishni talab qiladi |
| **Ranglar inline hex** | `Header.tsx`, `LeadForm.tsx`, `B2BPartnerForm.tsx`, `Footer.tsx`, 8 sahifa hero'si — `bg-[#1D4ED8]`, `text-[#1E293B]` | **[F]** Dark mode yoki brend o'zgarishi imkonsiz |
| **Hero gradient 8 sahifada bir xil** | `bg-gradient-to-br from-[#1D4ED8] to-[#0284C7] py-12 sm:py-16` — `directions`, `tariffs`, `library`, `reviews`, `about`, `partners`, `contact`, `privacy` (8 ta); `home` da boshqa gradient (`#1D4ED8 → #0369A1 → #0284C7`) | **[F]** Har sahifa "bir xil" ko'rinadi, brend ierarxiyasi yo'q |
| **Fokus ko'rinishi global emas** | `globals.css` da `:focus-visible` qoidasi yo'q; faqat ayrim inputlarda `focus:ring-2` | **[F]** Klaviatura bilan yurganda fokus ba'zi elementlarda ko'rinmas |
| **`prefers-reduced-motion` yo'q** | `globals.css` faqat `.animate-kmb-marquee` (24s linear) belgilaydi | **[F]** Vestibular sezgirlik uchun WCAG 2.2.2 buzilishi |
| **Sarlavha shkalasi qattiq px** | `text-3xl sm:text-4xl lg:text-[2.5rem]` (hero), `text-2xl`/`text-xl` boshqa joylarda | **[F]** Fluid tipografika yo'q; `uz` va `ko` matnlari bir xil o'lchamda |
| **`Pretendard` mavjud emas** | `globals.css` font stack'ida nom bor, fayl yo'q | **[F]** Audit `PERF-06` bilan mos |
| **Header balandligi 64px** | `h-16` (`Header.tsx`) | **[F]** Referens ritmi (katta header) bilan solishtirilmaydi |
| **Statistika bosh sahifada yo'q** | `about/page.tsx` da stats ishlatiladi, `home` da yo'q | **[F]** Birinchi ekranda ishonch dalili kam |
| **FAQ faqat bitta sahifada** | `FaqAccordion` faqat `directions/[slug]` da | **[F]** Referensda alohida FAQ sahifasi + bosh sahifada blok bor **[D]** |

### 2.5. a11y / SEO / perf holati (qisqa)

| Yo'nalish | Holat | Dalil |
|---|---|---|
| Heading tartibi | `TreatmentFinder` `h3` → keyin `h2` (sakrash), `Footer` `h3` lar `h2` siz | **[F]** audit `SEO-05` |
| `aria-live` | `LeadForm` xato blokida `role="alert"` bor; muvaffaqiyat panelida yo'q | **[F]** `LeadForm.tsx` |
| Modal | `role="dialog" aria-modal`, Esc — bor; **fokus trap, fokus qaytarish, scroll lock — yo'q** | **[F]** `LeadModal.tsx` |
| Karusel | `ClinicsMarquee` ikki nusxa track, `aria-hidden` yo'q | **[F]** |
| JSON-LD | `MedicalOrganization` (home), `FAQPage` (direction, bo'sh bo'lsa ham), `Article` (library detail) | **[F]** audit `SEO-02` |
| Metadata | `buildPageMetadata` canonical + hreflang + x-default `/uz`; `twitter` kartasi yo'q | **[F]** `src/lib/seo.ts` |
| Rasm | `next/image`, lekin hero va kartochkalarda `sizes` qo'lda yozilgan, LCP prioriteti yo'q | **[F]** `page.tsx` |
| Kesh | `force-dynamic` hamma joyda | **[F]** audit `PERF-01` |

---

## 3. Referens dizayn tahlili (TheGem Dental Care)

### 3.1. Manba holati (muhim)

| Narsa | Holat |
|---|---|
| Arxiv papkasi | `D:\Web-site\reference_frontend\reference-singlefile\` — **`src/` repo ichida EMAS** **[F]** |
| Fayl soni | 46 sahifa + `_index.json` + `MANIFEST.md` **[F]** |
| Format | SingleFile HTML (har biri 2.8–4.9 MB), `data:` URI ichida CSS/JS/rasm **[F]** |
| Hujjat nusxalari | `D:\Web-site\reference_frontend\docs\` va `D:\Web-site\src\docs\reference_frontend\` (15 fayl, ikkisi bir xil hajmda) **[F]** |
| `screenshots/` papkasi | **Mavjud emas**, garchi `README.md` da eslatilgan bo'lsa ham **[F]** → README da'vosi tasdiqlanmadi |
| Texnologiya | WordPress 6.7.1 + Elementor 3.25.11 + TheGem theme, jQuery 3.7.1, fancyBox 3.5.7, CF7 **[F]** `MANIFEST.md`, arxiv HTML `<body class="...elementor-kit-7...">` |
| Til | `<html lang="en-US">` — bir tilli demo **[F]** |

### 3.2. Referens bosh sahifasi tuzilmasi (arxiv matnidan tiklandi)

**[D]** `index.html` dagi matn oqimi va `title-*` klasslari asosida (bu — **tuzilma kuzatuvi**, o'lchov emas):

| # | Blok | Matn dalili (arxivdan) | KMB dagi ekvivalenti |
|---|---|---|---|
| 1 | Header: logo + menyu + telefon + CTA | `Menu`, `Services`, `Doctors`, `About`, `FAQ`, `+1 916-875-2235`, `MAKE AN APPOINMENT` | `Header.tsx` (bor, lekin ikkinchi CTA/telefon yo'q) |
| 2 | Mega-meny (services ro'yxati) | `Dental Implants`, `Tooth Extractions`, `General Dentistry`, `Cosmetic Dentistry` | "Yo'nalishlar" dropdown — **yo'q** |
| 3 | Hero (display tip) | `WELCOME TO SMILECARE DENTAL` (`title-h6`), `Dental Care` + `Creating the Perfect Smile` (`title-xlarge`), `Book Online` | Hero (bor) |
| 4 | Hero stats | `2,325+ Beautiful Smile Since 2008` | **Yo'q** (faqat about da) |
| 5 | Xizmatlar strip (4 karta) | `Dental Implants`, `Tooth Extractions`, `General Dentistry`, `Cosmetic Dentistry` | 6 ta "advantage" kartasi (boshqa mazmun) |
| 6 | Shifokorlar katalogi + filtr | `Dentist Team to Serve You`, `Show Filters`, specialties, `Dr. Liam Emerson … $ 70 / Reception` | `ClinicsMarquee` (faqat nom+logo, filtr yo'q) |
| 7 | "Nega biz" + rasm | `Creating Beautiful Smiles Every Day`, `0 + Years of Experience` → `We Care About Your Dental Health`, `Read More` | **Yo'q** (home da matn bloki yo'q) |
| 8 | Sharhlar (2 ta) | `Review From Our Clients`, `2,325+ Happy Clients`, `Devid Schultz` | Reviews (3 ta, kartochka) |
| 9 | CTA band | `Book Dentail Appointment`, `We Are open and Welcoming Patients`, `Make an Appoinment` | `Quick LeadForm` bandi (bor) |
| 10 | FAQ akkordeon (5–6 savol) | `Frequently Asked Question` + 5 ta `h4` savol | **Yo'q** (bosh sahifada) |
| 11 | Blog (3 ta) | `Latest News from Our Blog`, `View All News`, sanalar `August 23, 2024` | Library (3 ta) |
| 12 | Aloqa strip | `Get in Touch with Us Today: +1 916-875-2235`, `Get in Touch` | Footer'da (bor) |
| 13 | Footer | `TheGem is a trusted dentist…`, `Services`, `Opening Hours`, `Contact`, `Copyright © CodexThemes` | `Footer.tsx` (bor, ish vaqti ustuni yo'q) |
| — | Floating "buy now" | `Check Features`, `buy now`, `Close` | `FloatingWidget` (messenger) |

### 3.3. Referens dizayn tokenlari (arxiv CSS o'zgaruvchilari) — tasdiqlangan

**[F]** `index.html` dagi `--thegem-to-*` o'zgaruvchilari:

| Token | Qiymat | Izoh |
|---|---|---|
| `--thegem-to-body-font-family` | `Plus Jakarta Sans` | Asosiy matn shrifti |
| `--thegem-to-body-font-size` / line-height | `16px` / `25px` | 1.5625 |
| `--thegem-to-menu-font-size` / weight | `19px` / `600` | Navigatsiya |
| `--thegem-to-h1-font-size` | `36px`, `38px`, `50px` (responsive) | line-height `48px`, `53px`, `69px` |
| `--thegem-to-h2-font-size` | `30px`, `32px`, `36px` | |
| `--thegem-to-h3-font-size` | `24px`, `26px`, `28px` | |
| `--thegem-to-h4-font-size` | `22px`, `24px` | |
| `--thegem-to-h5-font-size` | `19px` | |
| `--thegem-to-h6-font-size` | `16px` | |
| `--thegem-to-xlarge-title-font-size` | `36px`, `50px`, `80px` | Hero display; `text-transform:uppercase; letter-spacing:.05em` |
| `--thegem-to-button-*` | bg `#0389DE`, hover `#000000`, color `#fff`, `letter-spacing:1px`, `uppercase` | CTA tugma |
| `--thegem-to-menu-level1-color` / hover | `#000000` / `#0389DE` | |
| `--thegem-to-menu-line-height` | `30px` | |

**Rang chastotasi (`#RRGGBB` bo'yicha, arxiv HTML da):** `#F0F3F2` (94), `#DFE5E8` (78), `#00BCD4` (72), `#3C3950` (65), `#99A9B5` (57), `#5F727F` (53), `#0389DE` (39), `#B6C6C9` (35), `#F4F6F7` (31), `#181828` (10), `#F44336` (9) **[F]**.

**Shriftlar (arxivda e'lon qilingan oilalar):** `Plus Jakarta Sans`, `Montserrat`, `Montserrat UltraLight`, `Roboto`, `Roboto Slab`, `Source Sans Pro`, `Helvetica Neue`, ikonka shriftlari (`TheGem Icons`, `ElegantIcons`, `FontAwesome`, `MaterialDesignIcons`, `thegem-socials`) **[F]**. → Xulosa: referens **bitta asosiy shrift** (Plus Jakarta Sans) + ikonka shriftlari ishlatadi; `Montserrat`/`Roboto` — demo boshqa bloklaridan qolgan.

**Radius / soya / transition:** arxiv HTML `transition: all .2s ease-in-out` va `transition: color .2s ease-in-out` naqshlarini ko'p ishlatadi (FAQ akkordeon panelida ko'rilgan) **[F]**. `border-radius` va soya qiymatlari `03-DESIGN_TOKENS.md` da hujjatlashtirilgan (20/23/45/5, `0 0 20px rgba(0,0,0,.07)`), lekin **arxivning asosiy CSS bloklarida bu raqamlar bo'yicha tasdiq topilmadi** **[?]** — shuning uchun ular "hujjat da'vosi" deb belgilanadi.

### 3.4. Hujjat vs arxiv: farqlar jadvali

| Hujjat da'vosi (`docs/reference_frontend/*`) | Arxivdan tasdiq | Xulosa |
|---|---|---|
| Asosiy shrift `Plus Jakarta Sans` | ✅ `--thegem-to-body-font-family` va bir necha `font-family` | Tasdiqlangan |
| Accent `#0389DE`, hover `#00AFF0` | ✅ `#0389DE` (39 marta); ❗ `#00AFF0` **top-20 chastota jadvalida yo'q** (≤6 marta bo'lishi mumkin) | Accent tasdiqlangan; hover rang amalda **boshqacha** — tugmada `#000000`, menyuda `#0389DE` **[F]** |
| `ink #3C3950`, `text #5F727F`, `muted #99A9B5`, `surface-alt #F0F3F2`, `soft #F4F6F7`, `border #DFE5E8` | ✅ chastota jadvalida bor | Tasdiqlangan |
| `secondary #00BCD4` | ✅ 72 marta (eng ko'p ishlatilgan) | Tasdiqlangan — lekin bu **dekorativ** rang, CTA emas |
| `danger #F44336`, `dark #181828` | ✅ 9 / 10 marta | Tasdiqlangan (kam ishlatiladi) |
| Header `104px` (shrink `72px`) | ❌ `104px` arxiv HTML da **topilmadi** | **[?]** Hujjat da'vosi, o'lchov talab |
| Konteyner `1265px` | ❌ `1265px` **topilmadi** | **[?]** ehtimol Elementor "boxed" defaulti; o'lchov talab |
| Radius `20/23/45/5px` | ❌ matn qidiruvida tasdiqlanmadi (CSS minifikatsiya qilingan) | **[?]** |
| Soya `0 0 20px rgba(0,0,0,.07)` | ❌ tasdiqlanmadi | **[?]** |
| Breakpointlar `600/768/992/1200/1400` | ❌ tasdiqlanmadi | **[?]** |
| `prefers-reduced-motion` qo'llanilishi | ✅ bor (`faq.html` da 2 ta moslik) | Tasdiqlangan — KMB da yo'q |
| Reveal animatsiya `translateY(30px)` stagger | ❌ tasdiqlanmadi | **[?]** |
| `screenshots/` papkasi | ❌ mavjud emas | Hujjat README'si noto'g'ri |
| Sahifalar soni `46` | ✅ `MANIFEST.md` 46 qator; `_index.json` 46 ta URL kaliti | Tasdiqlangan |

**[F]** Heading ierarxiyasi haqida aniqlik: arxiv `index.html` da **`<h1>` tegi umuman yo'q** — sahifa sarlavhalari `div` + `title-h1`/`title-xlarge` klasslari bilan berilgan (Elementor "heading widget"). Bu **referensning a11y kamchiligi**, KMB uchun nusxalanmaydi: KMB semantik `h1/h2/h3` ni **saqlab qoladi** va faqat vizual taqdimotni oladi.

### 3.5. Referensdan olinadigan 8 naqsh va olinmaydigan 6 narsa

| # | Olinadi (naqsh) | Sabab |
|---|---|---|
| 1 | Katta display sarlavha + qisqa eyebrow matni (hero) | Brend ishonchi; KMB `heroBadge` ini eyebrow sifatida ishlatadi |
| 2 | Hero ichida 2 ta parallel CTA (asosiy + telefon) | KMB da "Bepul maslahat" + telefon bor, lekin telefon hero'da yo'q |
| 3 | Hero'dan pastda "xizmatlar strip" (4–6 ixcham karta) | KMB "advantages" kartalari sifatida qayta ishlanadi |
| 4 | Filtrli katalog naqshi (kategoriya + qidiruv + "clear filters" + load-more) | `ReviewsCatalog` va `LibraryCatalog` bu naqshga keltiriladi |
| 5 | Sertifikat/awards bloki (chevron/ikonka + nom + yil) | KMB `CertificateGallery` + litsenziya raqami `A-2025-0001089` |
| 6 | CTA band (sarlavha + 1 jumla + tugma) sahifa oxirida, footer oldidan | KMB `Quick LeadForm` bandi shu shaklga keltiriladi |
| 7 | FAQ akkordeon, "+"↔"−" indikator | `FaqAccordion` mavjud; bosh sahifa va `contact` ga chiqariladi |
| 8 | Footer'da ish vaqti jadvali | `SiteSettingsData.work_hours_*` allaqachon mavjud **[F]** |

| # | Olinmaydi | Sabab |
|---|---|---|
| 1 | Yuqoridagi "buy now / Check Features" banner | Demo sotuv banneri, brendga zid |
| 2 | `Book Online` kabi orqada funksiya yo'q tugma | KMB da har CTA real oqimga (LeadModal) bog'lanadi |
| 3 | 46 sahifali mega-menyu | KMB 8 ta marshrutga ega; chuqur menyu foydalanuvchini chalkashtiradi |
| 4 | Grey-placeholder (`Lorem ipsum`) matn uslubi | KMB kontenti real va 4 tilda |
| 5 | Stomatologiya vizual metaforalari (tish) | Mavzu boshqa |
| 6 | Elementor/WordPress klass nomlari va DOM chuqurligi (`elementor-element-*` 5–7 qavat wrapper) | Next.js da semantik DOM yoziladi |

---

## 4. Dalillarga asoslangan qiyoslash

Har bir qator: **KMB (fayl bilan)** ↔ **Referens (arxiv bilan)** ↔ **Xulosa**.

| # | Qatlam | KMB hozir | Referens | Xulosa / qaror |
|---|---|---|---|---|
| C1 | Hero | 8 ichki sahifada bir xil gradient `#1D4ED8→#0284C7`; `home` da boshqa gradient; `h1 text-3xl sm:text-4xl lg:text-[2.5rem]` **[F]** `app/[lang]/page.tsx` | Display `title-xlarge` 36→50→80px, uppercase, `letter-spacing:.05em`, eyebrow `title-h6` **[F]** | **[T]** Hero 3 variantga bo'linadi: `home` (primary), `catalog` (light), `detail` (media) |
| C2 | Navigatsiya | 7 element + CTA, `h-16`, inline hex **[F]** `Header.tsx` | 5 asosiy + mega-menyu, telefon, `MAKE AN APPOINMENT`, `menu-font-size:19px` **[F]** | **[T]** 8 element (`partners` qo'shiladi), 1 ta CTA + telefon, `h-20/h-24` |
| C3 | Til almashtirish | Desktop segment `window.location.assign` (to'liq reload) **[F]** | Referens bir tilli — taqqoslash yo'q **[F]** | **[T]** `Link`/`router.replace` bilan soft navigatsiya; cookie saqlanadi |
| C4 | Kartochkalar | Har sahifada inline takror **[F]** | Elementor widget'lar (qayta ishlatiladi, lekin HTML og'ir: har karta 12+ `div`) **[D]** | **[T]** `DirectionCard`, `TariffCard`, `ClinicCard`, `ReviewCard`, `ArticleCard`, `TeamCard` |
| C5 | Filtrlar | `ReviewsCatalog` (3 filtr), `LibraryCatalog` (kategoriya + qidiruv) **[F]** | `Show Filters`, specialty/location/experience/availability/fee, `Clear Filters`, `Load More Doctors` **[D]** | **[T]** Umumiy `FilterBar` + `ResultsMeta` + `LoadMore` primitivlari |
| C6 | Ish vaqti | `SiteSettingsData.work_hours_*` modelda bor, footer'da **ko'rsatilmaydi** **[F]** | `Opening Hours` ustuni, kunlar bo'yicha qatorlar **[D]** `contact.html` | **[T]** Footer'ga 3-ustun sifatida chiqariladi |
| C7 | Statistika | `about` sahifasida **[F]** | `2,325+ Beautiful Smile Since 2008`, `0 + Years of Experience` **[D]** | **[T]** `StatsBand` komponenti; bosh sahifada hero ostida, `about` da qayta ishlatiladi |
| C8 | FAQ | Faqat `directions/[slug]` **[F]** | Alohida `faq.html` + bosh sahifada akkordeon **[D]** | **[T]** `home` va `contact` ga chiqariladi; yangi `/faq` marshruti **tavsiya etilmaydi** (TZ dan tashqari) |
| C9 | Sharhlar | 3 ta kartochka + `ReviewsCatalog` **[F]** | 2 ta katta sharh + `Happy Clients` sanoq **[D]** | **[T]** Bosh sahifada 1 ta "featured" sharh + 3 ta kichik karta |
| C10 | Blog/Library | 3 ta karta, `text-xl` sarlavha **[F]** | Sana + katta rasm + `View All News` **[D]** | **[T]** `ArticleCard` da sana `formatLocalizedDate` bilan (allaqachon mavjud) |
| C11 | Footer | 3 ustun, messenger tugmalari, disclaimer **[F]** | 4 blok: brend, `Services`, `Opening Hours`, `Contact` **[D]** | **[T]** 4 ustun; `Services` = **statik navigatsiya havolalari** (yangi DB so'rov qo'shilmaydi); `Opening Hours` = `work_hours_*` |
| C12 | Floating widget | Messenger FAB (56px, `#059669`) **[F]** | "buy now" demo banner (olinmaydi) | **[T]** Messenger FAB saqlanadi, lekin mobil uchun "call" tugmasi qo'shiladi |
| C13 | Ikonka tizimi | `lucide-react`, chalkash o'lchamlar (`h-4`, `h-5`, `h-6`, `h-7`) **[F]** | Ikonka shriftlari + SVG **[F]** | **[T]** 4 ta ruxsat etilgan o'lcham: `16/20/24/32` |
| C14 | Tipografika | Inter + Noto Sans KR, `text-3xl…text-[2.5rem]` **[F]** | Plus Jakarta Sans, h1 50px **[F]** | **[T]** Plus Jakarta Sans (`latin`+`cyrillic`) + Noto Sans KR; `clamp()` shkalasi |
| C15 | Motion | `.animate-kmb-marquee` (cheksiz 24s) **[F]** | `transition .2s ease-in-out` **[F]**, reveal `800ms` **[?]** | **[T]** 3 ta davomiylik tokeni (120/200/320ms); reveal faqat hero'da; `reduced-motion` istisnosi |
| C16 | Radius/soya | Tailwind default (`rounded-lg/xl`, `shadow-sm`) **[F]** | Mavzu radiuslari (hujjatda) **[?]** | **[T]** 4 radius tokeni: `4/12/20/999`; soya 2 daraja |

---

## 5. Taklif etilayotgan KMB vizual yo'nalishi

### 5.1. Dizayn pozitsiyasi (design stance)

**"Tibbiy ishonch + yo'l ko'rsatuvchi" (Clinical Wayfinding).** KMB — klinika emas, **koordinator**. Shuning uchun:

- **Rang:** sovuq klinik ko'k emas, **chuqur "navy-teal"** asos + **yorqin "signal" ko'k** accent. Ko'k ishonch beradi, teal — "sog'liq/yo'l" metaforasi; ikkisi ham referensdan olinadi (`#0389DE` ruhida), lekin KMB o'z brend qiymatlarini saqlaydi.
- **Tipografika:** bitta asosiy oila (**Plus Jakarta Sans**) — referens bilan bir xil, chunki bu shrift lotin+kirill ni teng qo'llaydi va `uz`/`ru`/`en` da izchil ko'rinadi; `ko` uchun **Noto Sans KR** fallback allaqachon bog'langan **[F]**.
- **Layout:** keng konteyner (`1200px`) + 12-kolonli grid; kartochkalar "yumshoq" (radius 20), lekin **faqat interaktiv elementlarda soya** — statik bloklar chegara bilan ajratiladi.
- **Brend elementi (bitta memorable moment):** **"Patient Journey" vertikal chizig'i** — 5 qadam, har qadamda ikonka + nom + 1 jumla; chiziq scroll bo'ylab "to'ladi" (`scaleY` transform, `reduced-motion` da statik).
- **Kamchilik:** gradient hero 9 sahifada **kamaytiriladi** — faqat `home` va `detail` sahifalarda; katalog sahifalarda **oq fon + katta sarlavha + breadcrumb** (broadsheet'ga o'xshamasligi uchun chegara chizig'i va katta bo'sh joy ishlatiladi).

### 5.2. Palitra (taklif) — 6 ta asosiy rol

| Rol | Token | Hex | Ishlatilishi | Kontrast |
|---|---|---|---|---|
| Base (navy-teal) | `--kmb-color-primary` | `#0B3B5C` | Header fon (dark variant), footer, sarlavhalar | white on `#0B3B5C` ≈ **11.7:1** ✅ **[Fz]** (WCAG formula bo'yicha hisoblangan) |
| Action (signal blue) | `--kmb-color-action` | `#0B6BCB` | Asosiy CTA, havola, fokus halqasi | white on `#0B6BCB` ≈ **5.3:1** ✅ **[Fz]** |
| Accent (teal) | `--kmb-color-accent` | `#0E8F7E` | Ikonka fonlari, "tasdiqlangan" belgilari, ijobiy holat | white on `#0E8F7E` ≈ **4.0:1** ⚠️ → oq matn bilan **ishlatilmaydi**; faqat ikonka/fon |
| Surface | `--kmb-color-surface` | `#FFFFFF` | Kartochka, modal | — |
| Surface-alt | `--kmb-color-surface-alt` | `#F2F6FA` | Seksiya almashinuvi, input fon | ink on `#F2F6FA` ≈ **15.0:1** ✅ |
| Ink | `--kmb-color-ink` | `#10222E` | Asosiy matn | white on `#10222E` ≈ **16.3:1** ✅ |
| Muted | `--kmb-color-muted` | `#5A6B78` | Ikkilamchi matn | `#5A6B78` on white ≈ **5.5:1** ✅ **[Fz]** |

**[T] Nima uchun referens `#0389DE` to'g'ridan-to'g'ri olinmaydi:** u KMB fonida `#1D4ED8` bilan birga "ikkita ko'k" konfliktini beradi, va white on `#0389DE` kontrasti ~3.6:1 (WCAG AA matn uchun `4.5:1` talab) — shuning uchun `#0B6BCB` tanlandi. Bu **qaror**, nusxa emas.

**Brend uzluksizligi:** mavjud `#1D4ED8`/`#0284C7`/`#059669` qiymatlari o'z joyida qoladi, faqat **token orqali** chaqiriladi (`--kmb-color-brand-blue`, `--kmb-color-brand-accent`, `--kmb-color-brand-emerald`) — migratsiya bosqichma-bosqich, "big bang" emas. Ya'ni: **visual refresh, identity rewrite emas**.

### 5.3. Tipografika qarori

| Element | Shrift | O'lcham (clamp) | Og'irlik | Line-height | Harf oralig'i |
|---|---|---|---|---|---|
| Display (hero) | Plus Jakarta Sans | `clamp(2.25rem, 1.6rem + 3.2vw, 4rem)` → 36→64px | 700 | 1.05 | `-0.02em` |
| H1 (sahifa) | Plus Jakarta Sans | `clamp(1.875rem, 1.5rem + 1.6vw, 2.75rem)` → 30→44px | 700 | 1.15 | `-0.01em` |
| H2 (seksiya) | Plus Jakarta Sans | `clamp(1.5rem, 1.3rem + 1vw, 2rem)` → 24→32px | 600 | 1.25 | `0` |
| H3 (karta) | Plus Jakarta Sans | `1.25rem` (20px) | 600 | 1.3 | `0` |
| Body | Plus Jakarta Sans | `1rem` (16px) | 400 | 1.65 | `0` |
| Body-lg (kirish) | Plus Jakarta Sans | `1.125rem` (18px) | 400 | 1.6 | `0` |
| Small / meta | Plus Jakarta Sans | `0.875rem` (14px) | 500 | 1.5 | `0.01em` |
| Eyebrow (label) | Plus Jakarta Sans | `0.75rem` (12px) | 600 | 1.4 | `0.08em`, uppercase |
| `ko` istisnosi | Noto Sans KR | bir xil shkala | 400/700 | `+0.05` (koreys tilida line-height kattaroq) | `0` |

**[F]** Hozirgi `globals.css` `--font-sans` da `Inter, Pretendard, Noto KR` bor; `Pretendard` fayli yo'q → yangi stack: `"Plus Jakarta Sans", "Inter", "Noto Sans KR", system-ui, sans-serif`. `Inter` fallback sifatida qoladi (o'chirilmaydi, chunki `next/font` uni `layout.tsx` da yuklaydi **[F]**).

**Qoida:** bitta oila + bitta `ko` fallback. Uchinchi oila **qo'shilmaydi** (frontend-design: "use one family or two, and if two, make them clearly distinct").

### 5.4. Layout kontseptsiyasi (ASCII wireframe)

**Home (desktop ≥1200px):**
```text
┌──────────────────────────────────────────────────────────────┐
│ HEADER  logo        nav(8)         tel     [Bepul maslahat]  │ h-96
├──────────────────────────────────────────────────────────────┤
│ HERO  (navy-teal bg, 2 kolon)                                │
│  ┌ badge ────────────┐        ┌───────────────────────────┐ │
│  │ H1 display 2 qator │        │  rasm (klinika/Seul)      │ │
│  │ subtitle 1–2 jumla │        │  + sertifikat badge       │ │
│  │ [Maslahat][Telefon]│        └───────────────────────────┘ │
│  └────────────────────┘                                      │
├──────────────────────────────────────────────────────────────┤
│ STATS BAND (4 ustun, hairline ajratgichlar)                   │
├──────────────────────────────────────────────────────────────┤
│ ADVANTAGES  (3×2 grid, ikonka + sarlavha + 1 jumla)          │
├──────────────────────────────────────────────────────────────┤
│ TREATMENT FINDER (surface-alt, 2 kolon: filtr | natija)      │
│ YO'NALISHLAR  (6 karta grid)                                 │
├──────────────────────────────────────────────────────────────┤
│ JARAYON — "Patient Journey" (vertikal 5 qadam, chiziq)       │
├──────────────────────────────────────────────────────────────┤
│ TARIFLAR (3 karta, "popular" badge)   → [Barchasi]           │
├──────────────────────────────────────────────────────────────┤
│ KLINIKALAR (marquee, aria-hidden ikkinchi track)             │
├──────────────────────────────────────────────────────────────┤
│ SHARHLAR (1 featured + 3 kichik)                             │
├──────────────────────────────────────────────────────────────┤
│ KUTUBXONA (3 karta)                                          │
├──────────────────────────────────────────────────────────────┤
│ CTA BAND (2 kolon: matn | compact LeadForm)                  │
├──────────────────────────────────────────────────────────────┤
│ FAQ (akkordeon, 5 savol)                                     │
├──────────────────────────────────────────────────────────────┤
│ FOOTER (4 ustun + ish vaqti + disclaimer)                    │
└──────────────────────────────────────────────────────────────┘
```

**Katalog sahifasi (directions / tariffs / library / reviews):**
```text
┌──────────────────────────────────────────────────────────────┐
│ HEADER                                                       │
├──────────────────────────────────────────────────────────────┤
│ PAGE HERO (oq fon)                                           │
│  Bosh sahifa › Yo'nalishlar            (breadcrumb)          │
│  H1 30–44px                                                  │
│  1 jumla tavsif                        [ixtiyoriy CTA]       │
│  ─────────────────────────────────────── (hairline)          │
├──────────────────────────────────────────────────────────────┤
│ FILTR BAR (sticky, keng ekranda)  |  natija sanoq            │
├──────────────────────────────────────────────────────────────┤
│ GRID: 1 / 2 / 3 kolon                                        │
│  [card] [card] [card]                                        │
│  [card] [card] [card]                                        │
│  [Load more]                                                 │
├──────────────────────────────────────────────────────────────┤
│ CTA BAND                                                     │
├──────────────────────────────────────────────────────────────┤
│ FOOTER                                                       │
└──────────────────────────────────────────────────────────────┘
```

**Alignment qoidasi:** matn **chapga tekislangan** (o'qish oqimi); faqat hero ichidagi 1 ta jumla va CTA band sarlavhasi markazlashtirilishi mumkin. "[F] Hozirgi `home` da hero markazda (`text-center`)" → **[T]** `home` hero'si chapga tekislanadi (navy fon, rasm o'ngda) — bu "templated AI look"dan (markazlashtirilgan katta sarlavha + gradient) chiqish usuli.

---

## 6. To'liq dizayn tokenlari

Uch qatlamli arxitektura: **primitive → semantic → component**. Tailwind 4 da `@theme` bilan CSS o'zgaruvchilar sifatida yoziladi, shuning uchun TypeScript o'zgarishi shart emas (faqat `globals.css`).

### 6.1. Primitivlar (raw palette)

| Token | Qiymat | Izoh |
|---|---|---|
| `--kmb-raw-navy-900` | `#0B3B5C` | Brend chuqur ko'k |
| `--kmb-raw-navy-800` | `#12496E` | Hover |
| `--kmb-raw-blue-600` | `#0B6BCB` | Action |
| `--kmb-raw-blue-700` | `#0959A8` | Action hover |
| `--kmb-raw-blue-50` | `#EAF2FB` | Action surface |
| `--kmb-raw-teal-600` | `#0E8F7E` | Accent |
| `--kmb-raw-teal-50` | `#E7F4F2` | Accent surface |
| `--kmb-raw-ink-900` | `#10222E` | Matn |
| `--kmb-raw-ink-600` | `#5A6B78` | Ikkilamchi matn |
| `--kmb-raw-line-200` | `#DCE5EC` | Chegara |
| `--kmb-raw-surface-50` | `#F2F6FA` | Seksiya foni |
| `--kmb-raw-amber-100` | `#FEF3C7` | Ogohlantirish (mavjud `#FEF9C3` ning kontrasti yaxshilangan varianti) |
| `--kmb-raw-red-600` | `#C2372C` | Xato |
| `--kmb-raw-green-600` | `#1F7A4D` | Muvaffaqiyat |
| `--kmb-raw-white` / `--kmb-raw-black` | `#FFFFFF` / `#0A0F14` | |

### 6.2. Semantik tokenlar

| Semantic token | Primitiv | Ishlatilishi |
|---|---|---|
| `--kmb-color-bg` | `white` | Sahifa foni |
| `--kmb-color-bg-subtle` | `surface-50` | Almashinuvchi seksiyalar |
| `--kmb-color-fg` | `ink-900` | Asosiy matn |
| `--kmb-color-fg-muted` | `ink-600` | Meta, tavsif |
| `--kmb-color-border` | `line-200` | Karta/ajratgich chegarasi |
| `--kmb-color-primary` | `navy-900` | Brend fonlari |
| `--kmb-color-action` / `-hover` | `blue-600` / `blue-700` | CTA |
| `--kmb-color-action-subtle` | `blue-50` | CTA ustidagi ikonka foni |
| `--kmb-color-accent` / `-subtle` | `teal-600` / `teal-50` | Tasdiq, ijobiy. **Diqqat:** oq matn `teal-600` ustida ≈4.0:1 → teal faqat fon/ikonka sifatida, oq matn bilan ishlatilmaydi. Katta matn yoki `-700 #0A7568` (hisoblash kerak) kerak bo'lsa alohida token |
| `--kmb-color-danger` / `-success` / `-warning` | `red-600` / `green-600` / `amber-100` | Holat |
| `--kmb-color-focus` | `blue-600` | Fokus halqasi |
| `--kmb-color-on-primary` | `white` | Primary fon ustidagi matn |

**[T] Brend moslik qatlami** (migratsiya uchun, keyin o'chiriladi):

| Legacy token | Qiymat (mavjud) | Yangi semantic |
|---|---|---|
| `--color-brand-blue` | `#1D4ED8` | `--kmb-color-action` (bosqich 4 da) |
| `--color-brand-accent` | `#0284C7` | `--kmb-color-action-hover` |
| `--color-brand-emerald` | `#059669` | `--kmb-color-accent` |
| `--color-surface-sky` | `#F0F9FF` | `--kmb-color-action-subtle` |
| `--color-ink` | `#1E293B` | `--kmb-color-fg` (zichroq) |
| `--color-muted` | `#64748B` | `--kmb-color-fg-muted` |
| `--color-warning` | `#FEF9C3` | `--kmb-color-warning` (`#FEF3C7` tavsiya) |

### 6.3. Spacing, radius, soya, z-index, motion

| Guruh | Tokenlar |
|---|---|
| Spacing (4px baza) | `--kmb-space-1:4px`, `-2:8px`, `-3:12px`, `-4:16px`, `-5:24px`, `-6:32px`, `-7:48px`, `-8:64px`, `-9:96px`, `-10:120px` |
| Seksiya padding (vertikal) | `--kmb-section-py: clamp(48px, 6vw, 96px)` |
| Konteyner | `--kmb-container: 1200px`, `--kmb-container-wide: 1440px`, gutter `clamp(16px, 4vw, 40px)` |
| Radius | `--kmb-radius-xs:4px` (badge), `--kmb-radius-sm:12px` (input), `--kmb-radius-md:16px` (karta), `--kmb-radius-lg:20px` (katta karta), `--kmb-radius-pill:9999px` (chip/tugma) |
| Soya | `--kmb-shadow-sm: 0 1px 2px rgba(16,34,46,.06)`, `--kmb-shadow-md: 0 8px 24px rgba(16,34,46,.10)`, `--kmb-shadow-lg: 0 24px 48px rgba(16,34,46,.16)` (modal) |
| Chegara | `--kmb-hairline: 1px solid var(--kmb-color-border)` |
| Z-index | `--kmb-z-header:40`, `--kmb-z-sticky-bar:50`, `--kmb-z-float:1000`, `--kmb-z-modal:1100`, `--kmb-z-lightbox:1200`, `--kmb-z-toast:1300` **[F]** mavjud qiymatlar bilan mos (`z-40`, `z-[1000]`, `z-[1100]`, `z-[1200]`) |
| Motion | `--kmb-dur-fast:120ms`, `--kmb-dur-base:200ms`, `--kmb-dur-slow:320ms`, `--kmb-dur-reveal:640ms`, `--kmb-ease: cubic-bezier(.25,.46,.45,.94)`, `--kmb-ease-out: cubic-bezier(.16,1,.3,1)` |
| Fokus | `--kmb-focus-ring: 0 0 0 3px color-mix(in srgb, var(--kmb-color-focus) 45%, transparent)` |

### 6.4. Tipografika tokenlari

| Token | Qiymat |
|---|---|
| `--kmb-font-sans` | `"Plus Jakarta Sans","Inter","Noto Sans KR",system-ui,sans-serif` |
| `--kmb-font-kr` | `"Noto Sans KR","Plus Jakarta Sans",sans-serif` |
| `--kmb-fs-display` | `clamp(2.25rem, 1.6rem + 3.2vw, 4rem)` |
| `--kmb-fs-h1` | `clamp(1.875rem, 1.5rem + 1.6vw, 2.75rem)` |
| `--kmb-fs-h2` | `clamp(1.5rem, 1.3rem + 1vw, 2rem)` |
| `--kmb-fs-h3` | `1.25rem` |
| `--kmb-fs-body-lg` | `1.125rem` |
| `--kmb-fs-body` | `1rem` |
| `--kmb-fs-sm` | `0.875rem` |
| `--kmb-fs-xs` | `0.75rem` |
| `--kmb-lh-tight` / `-snug` / `-normal` / `-relaxed` | `1.05` / `1.2` / `1.5` / `1.65` |
| `--kmb-tracking-tight` / `-wide` | `-0.02em` / `0.08em` |

**[T] Amalga oshirish shakli (`globals.css`):** qiymatlar `:root` da xom CSS o'zgaruvchilari sifatida, keyin `@theme inline` da `--color-*`, `--radius-*`, `--shadow-*`, `--font-*`, `--spacing-*` ga **map** qilinadi. Sabab: `@theme inline` o'zgaruvchilarni utility klasslarga aylantiradi (`bg-action`, `rounded-md`, `shadow-md`), lekin `clamp()`/`color-mix()` bilan ishlaganda xom o'zgaruvchi kerak bo'ladi.

---

## 7. Sahifa-bo'yicha redesign spetsifikatsiyasi

Har bir sahifa uchun: **mazmun manbai (DB)**, **seksiya tartibi**, **komponentlar**, **o'zgarmas shartnomalar (E2E)**, **4-til holati**.

**[F] Muhim aniqlik — "clinics" sahifasi yo'q:** KMB da alohida `/[lang]/clinics` marshruti **mavjud emas**. Klinikalar uch joyda ko'rinadi: bosh sahifa marquee (`ClinicsMarquee`), yo'nalish detali (bog'langan klinikalar) va `partners` sahifasi (hospital kartalari). Redesign rejasida "clinics" **yangi marshrut sifatida qo'shilmaydi** — bu TZ va `sitemap.ts` ga zid bo'lardi; faqat `ClinicCard` komponenti tizimlashtiriladi.

### 7.1. `/[lang]` — Bosh sahifa (`app/[lang]/page.tsx`)

| # | Seksiya | Manba | Komponent | Hozirgi holat |
|---|---|---|---|---|
| 1 | Hero | `messages.seo.home*`, `common.slogan`, `settings` | `PageHero` `tone="primary"` + `HomeHeroActions` (mavjud) | **[F]** markazlashgan gradient, rasm opacity-20 |
| 2 | Stats band | `SiteSetting.stats` | `StatsBand` (yangi) | **[F]** yo'q |
| 3 | Advantages (6) | `messages.home.advantages*` | `FeatureGrid` + `FeatureCard` (yangi) | **[F]** 6 karta bor |
| 4 | Treatment finder | `Direction` ro'yxati | `TreatmentFinder` (**saqlanadi**) | **[F]** `data-testid="treatment-finder"` |
| 5 | Yo'nalishlar grid | `Direction` | `DirectionCard` (yangi) | **[F]** inline |
| 6 | Patient Journey (5 qadam) | `messages.home.steps*` | `ProcessTimeline` (yangi) | **[F]** 5 qadam bor, bezaksiz |
| 7 | Tariflar (3) | `Tariff` (take 3) | `TariffCard` (yangi) | **[F]** `data-testid="tariff-card"` |
| 8 | Klinikalar | `Clinic` | `ClinicsMarquee` (**saqlanadi, a11y tuzatiladi**) | **[F]** |
| 9 | Sharhlar (featured + 3) | `Review` (take 3) | `ReviewCard` (yangi) | **[F]** |
| 10 | Kutubxona (3) | `Article` (take 3) | `ArticleCard` (yangi) | **[F]** |
| 11 | CTA band + compact form | `LeadForm` compact | `CtaBand` (yangi) + `LeadForm` | **[F]** `quickForm*` kalitlari |
| 12 | FAQ (5) | `Direction.faqs` yig'indisi **yoki** yangi `home.faq*` kalitlari **[T]** | `FaqAccordion` (**saqlanadi**) | **[F]** yo'q |

**Shartnomalar:** `data-testid="treatment-finder"` ichidagi **birinchi `<select>` — direction**; `data-testid="tariff-card"`; marshrut `/[lang]` da `MedicalOrganization` JSON-LD **[F]**.

### 7.2. `/[lang]/directions` — Yo'nalishlar katalogi

| Element | Spetsifikatsiya |
|---|---|
| Hero | `PageHero` (oq fon): breadcrumb `Bosh sahifa › nav.directions`, H1 (`seo.directionsTitle`), 1 jumla (`common.directions.*` tavsifi) |
| Filtr | **[T]** `DirectionFilter` — "Barchasi" + 6 kanonik slug (`CANONICAL_DIRECTION_SLUGS`) chip'lari. Hozir bu sahifada filtr yo'q **[F]** |
| Grid | 1/2/3 kolon; `DirectionCard`: cover rasm 16:9, H3 nom, 2 qator `shortDesc` (`getLocalizedField`), davomiylik/narx emas — "Batafsil →" |
| Bo'sh holat | **[T]** `EmptyState` (ikonka + 1 jumla + CTA "Bepul maslahat") |
| Schema | **[T]** `CollectionPage` + `ItemList` JSON-LD (SEO 12-bo'lim) |

### 7.3. `/[lang]/directions/[slug]` — Yo'nalish detali

| Element | Spetsifikatsiya | Manba |
|---|---|---|
| Hero | `PageHero tone="media"`: cover rasm (aspect 16:9 → 21:9), H1, `shortDesc`, 2 CTA (Maslahat / Telegram) | `Direction.coverImage/name_*` |
| Sidebar (desktop) | "Narx ol" karta (sticky, `position: sticky; top: calc(var(--kmb-header-h) + 24px)`) — `LeadForm` prefilled `direction` bilan | `LeadForm` `direction` prop **[F]** |
| Body | `prose` (`@tailwindcss/typography`), `max-w-[68ch]` | `Direction.body_*` |
| Hujjatlar | `docsList_*` checklist (`CheckCircle2`), `border-l` bilan | **[F]** mavjud |
| Klinikalar | `ClinicCard` ro'yxati (bog'langan slug'lar bo'yicha) | `Clinic.directionSlugs` |
| FAQ | `FaqAccordion` + `FAQPage` JSON-LD **faqat `faqs.length > 0`** bo'lsa | `Direction.faqs` |
| Boshqa yo'nalishlar | 3 ta `DirectionCard` | **[F]** mavjud |

**[T] Muhim:** `FAQPage` JSON-LD bo'sh massiv bilan chiqmasligi kerak (audit `SEO-02`).

### 7.4. `/[lang]/tariffs` — Tariflar

| Element | Spetsifikatsiya |
|---|---|
| Hero | `PageHero`, H1 `seo.tariffsTitle` |
| Kartalar | 4 kolon (≥1280), 2 (≥768), 1 (mobil); `TariffCard`: nom H3, `duration`, `priceNote`, `included_*` (✓), `excluded_*` (✕, muted), CTA "Batafsil" → `OpenModalButton sourcePage="tariffs" tariffName` **[F]** |
| "Popular" | `isPopular` → tepada `Badge` + `ring-2 ring-action` **[F]** hozir mavjud |
| Filtr | **[T]** ixtiyoriy: `duration` bo'yicha chip |
| Solishtirish | **[T] Taklif etilmaydi** (TZ da yo'q; scope creep) |

### 7.5. `/[lang]/library` va `/[lang]/library/[slug]`

| Element | Spetsifikatsiya |
|---|---|
| Katalog | `LibraryCatalog` (**saqlanadi**): qidiruv + kategoriya tab + 9/sahifa; URL `?category=` **[F]** |
| Karta | `ArticleCard`: cover, sana (`formatLocalizedDate`), kategoriya chip, H3, 2 qator excerpt, `minutesRead` |
| Detal | `ProseArticle`: `max-w-[68ch]`, `Lead`, `Blockquote`, `Figure` uslublari; YouTube embed (noCookie) **[F]** |
| Schema | `Article` + `BreadcrumbList` + `author` (audit `SEO-02` to'liq bo'lsin) |

### 7.6. `/[lang]/reviews`

| Element | Spetsifikatsiya |
|---|---|
| Stats | `ReviewsCatalog` stats bloki (**saqlanadi**) — o'rtacha reyting, jami, taqsimot |
| Filtrlar | 3 filtr (**saqlanadi**), `FilterBar` ga ko'chiriladi (ko'rinish bir xil bo'ladi) |
| Karta | `ReviewCard`: avatar (ism bosh harfi), ism, davlat (`common.countries.*`), yulduzlar, matn, `data-testid="review-card"` **[F]** |
| Rasm/Video | `data-testid="review-image"` + `ImageLightbox` (klaviatura: `←/→/Esc`) **[F]** |
| Load more | 10 ta/sahifa (**saqlanadi**) |

### 7.7. `/[lang]/about`

| Element | Spetsifikatsiya |
|---|---|
| Hero | `PageHero` + litsenziya raqami `A-2025-0001089` badge (**[F]** `site-settings.ts` da) |
| Missiya | `settings.mission_text_*` 2 kolon (matn / rasm `about-office.webp`) |
| Sertifikatlar | `CertificateGallery` (**saqlanadi**, `data-testid="certificate-thumb"`), grid 2/3/4 |
| Statistika | `StatsBand` (**qayta ishlatiladi** — bosh sahifadagi bilan bir xil komponent) |
| Jamoa | `TeamCard` (yangi): rasm 4:5, ism, lavozim; `team_visible` shartiga bo'ysunadi **[F]** |

### 7.8. `/[lang]/contact`

| Element | Spetsifikatsiya |
|---|---|
| Hero | `PageHero`, H1 `seo.contactTitle` |
| Ogohlantirish | `#FEF9C3`/`#FEF3C7` ogohlantirish kartasi (`WarningNote`) — **[F]** mavjud, UZ ofis yo'qligi haqida |
| Forma | `LeadForm` (2 bosqich) 2/3 kenglik |
| Aloqa kartasi | Korea ofis: manzil, telefon (`tel:` havola), ish vaqti, xarita havolasi — **emoji bayroqlar `lucide` ikonkalarga almashtiriladi** **[T]** |
| Xarita | `iframe` (lazy) — `loading="lazy"`, `title` atributi majburiy **[T]** |
| FAQ | 3–4 savol `FaqAccordion` bilan **[T]** |

### 7.9. `/[lang]/partners`

| Element | Spetsifikatsiya |
|---|---|
| Hero | `PageHero`, H1 `seo.partnersTitle` |
| B2B afzalliklari | 3–4 `FeatureCard` |
| Klinikalar | `ClinicCard` grid (logo, nom, shahar) |
| Forma | `B2BPartnerForm` → **`Field` primitivlari** orqali qayta yoziladi (mantiq o'zgarmaydi) **[F]** |
| Nav | **[T]** `partners` header nav'ga qo'shiladi (hozir faqat footer'da) |

### 7.10. `/[lang]/privacy`, `error.tsx`, `not-found.tsx`

| Sahifa | Spetsifikatsiya |
|---|---|
| Privacy | `ProseLegal` shabloni: `max-w-[68ch]`, bo'limlar orasida hairline, oxirida "yangilangan sana" |
| `error.tsx` | `ErrorState`: kod, 1 jumla, 2 CTA ("Qayta urinish" / "Bosh sahifa") — hozir oddiy **[F]** |
| `not-found.tsx` | `EmptyState` + qidiruv taklifi + mashhur 4 yo'nalish |

---

## 8. Qayta ishlatiladigan komponent arxitekturasi

### 8.1. Qatlamlar

```text
components/
  ui/          ← primitivlar (holat, fokus, a11y — 100% biznes mantiqdan xoli)
  layout/      ← global qobiq
  cards/       ← domen kartochkalari (Direction/Tariff/Clinic/Review/Article/Team)
  sections/    ← sahifa bo'limlari (PageHero, CtaBand, StatsBand, FaqSection...)
  forms/       ← formalar va ularning primitivlari
  public/      ← sahifaga xos, lekin bir necha joyda ishlatiladigan (kataloglar)
```

### 8.2. Primitivlar (`components/ui/`) — tavsiya etiladigan API

| Komponent | Props (imzo) | a11y talablari |
|---|---|---|
| `Button` | `{ variant?: 'primary' \| 'secondary' \| 'ghost' \| 'danger'; size?: 'sm' \| 'md' \| 'lg'; asChild?: false; loading?: boolean; iconLeft/iconRight?: ReactNode }` + native attrs | `min-h-11` (44px), fokus halqasi, `disabled` da `aria-disabled` |
| `IconButton` | `{ label: string; icon: ReactNode; variant }` | `aria-label` **majburiy** |
| `Badge` | `{ tone: 'neutral' \| 'action' \| 'accent' \| 'warning' \| 'danger'; children }` | Rang + matn (faqat rang bilan ma'no bermaslik) |
| `Card` | `{ as?: 'article' \| 'li' \| 'div'; interactive?: boolean; padded?: boolean }` | `interactive` da hover/focus birga |
| `Section` | `{ as?: 'section'; id?: string; tone?: 'base' \| 'subtle' \| 'primary'; spacing?: 'sm' \| 'md' \| 'lg' }` | — |
| `Container` | `{ size?: 'default' \| 'wide' \| 'prose' }` | — |
| `SectionHeading` | `{ eyebrow?: string; title: string; description?: string; level?: 2 \| 3; align?: 'left' \| 'center'; action?: ReactNode }` | `level` bo'yicha to'g'ri teg; `aria-labelledby` |
| `Prose` | `{ html: string; className?: string }` | `prose` klasslari, `max-w-[68ch]` |
| `Sticky Aside` | `{ children }` | `top` offset header balandligiga bog'lanadi |
| `FilterBar` | `{ children; resultCount: number; onClear?: () => void }` | `role="search"` (qidiruv bo'lsa) |
| `Chip` / `ChipGroup` | `{ items: { value: string; label: string }[]; value; onValueChange; ariaLabel }` | `aria-pressed` |
| `Field` (input wrapper) | `{ id, label, hint?, error?, required?, children }` | `aria-describedby` = `hint`/`error` id; `aria-invalid` |
| `Input` / `Select` / `Textarea` | native attrs + `error?: boolean` | `min-h-11`, `text-base` (iOS zoom yo'q) |
| `Checkbox` | `{ label: ReactNode; checked; onChange; error? }` | `error` da `aria-describedby` |
| `Accordion` | `{ items: { id, question, answer }[]; allowMultiple?: false }` | `aria-expanded`, `aria-controls`, `h3 > button` |
| `Dialog` | `{ open; onOpenChange; title; description?; children }` | fokus trap, Esc, backdrop, **scroll lock**, fokus qaytarish |
| `Tabs` | `{ items; value; onChange }` | `role="tablist"`, `←/→`, `aria-selected` |
| `Toast` | `{ tone; message }` | `role="status"` / `role="alert"` |
| `Skeleton` | `{ lines?: number; className }` | `aria-hidden`, `prefers-reduced-motion` da statik |
| `Breadcrumbs` | `{ items: { label, href? }[] }` | `<nav aria-label>` + `ol` |
| `EmptyState` / `ErrorState` | `{ icon, title, description, actions }` | — |
| `Pagination` / `LoadMore` | `{ page, total, onLoadMore, isLoading }` | `aria-live="polite"` natija sanoq uchun |

### 8.3. Domen kartochkalari (`components/cards/`)

| Komponent | Props | Ishlatiladigan joy |
|---|---|---|
| `DirectionCard` | `{ direction: Direction; locale; variant?: 'default' \| 'compact' }` | home §5, directions, direction detail (boshqalar) |
| `TariffCard` | `{ tariff: Tariff; locale; onRequest: (name: string) => void }` + `data-testid="tariff-card"` | home §7, tariffs |
| `ClinicCard` | `{ clinic: Clinic; locale; variant?: 'logo' \| 'full' }` | home (marquee), direction detail, partners |
| `ReviewCard` | `{ review: Review; locale; onImageClick }` + `data-testid="review-card"` | home §9, reviews |
| `ArticleCard` | `{ article: Article; locale; variant?: 'default' \| 'compact' }` | home §10, library, article detail (bog'liq) |
| `TeamCard` | `{ member: TeamMember; locale }` | about |
| `FeaturedReview` | `{ review: Review; locale }` | home §9 |

**Qoida [T]:** kartochka **o'z ma'lumot yuklamasini qilmaydi** (fetch yo'q) — ma'lumot server komponentdan prop sifatida keladi (hozirgi `page.tsx` naqshiga mos **[F]**).

### 8.4. Seksiya komponentlari (`components/sections/`)

| Komponent | Props | Ishlatiladi |
|---|---|---|
| `PageHero` | `{ title, description?, breadcrumbs?, actions?, tone?: 'light' \| 'primary' \| 'media'; media?: {src, alt} }` | 9 sahifa |
| `CtaBand` | `{ title, description, form?: 'compact' \| 'link' , sourcePage }` | home, tariffs, reviews, directions, library |
| `StatsBand` | `{ stats: SiteSettingsData['stats'], tone?: 'light' \| 'primary' }` | home, about |
| `FaqSection` | `{ items, title, description? }` | home, contact, direction detail |
| `ProcessTimeline` | `{ steps: { title, description }[] }` | home |
| `FeatureGrid` | `{ features: { icon, title, description }[]; columns?: 2 \| 3 }` | home (§3), partners |
| `ContactStrip` | `{ phone, telegram, whatsapp, workHours }` | footer, home (ixtiyoriy) |

### 8.5. Qayta ishlatish xaritasi (dedup natijasi)

| Hozirgi dublikat | Manba | Yangi uy |
|---|---|---|
| Direction karta JSX (3 joyda) | `home/page.tsx`, `directions/page.tsx`, `directions/[slug]/page.tsx` **[F]** | `DirectionCard` |
| Tariff karta JSX (2 joyda) | `home/page.tsx`, `tariffs/page.tsx` **[F]** | `TariffCard` |
| Article karta (2 joyda) | `home`, `library` **[F]** | `ArticleCard` |
| Review karta (2 joyda) | `home`, `ReviewsCatalog` **[F]** | `ReviewCard` |
| Hero gradient block (9 joyda) | 9 sahifa **[F]** | `PageHero` |
| Input/select/textarea klass satri (`min-h-[44px] rounded-lg border … focus:ring-2 …`) | `LeadForm`, `B2BPartnerForm` **[F]** | `Input`, `Select`, `Textarea`, `Field` |
| Telefon `normalizePhone` + validatsiya | `LeadForm`, `B2BPartnerForm` **[F]** | `lib/validators` (**saqlanadi**), faqat UI birlashtiriladi |
| Sana formatlash | `formatLocalizedDate` | **Mavjud, o'zgartirilmaydi** |

---

## 9. Taklif etilayotgan fayl tuzilmasi

### 9.1. Yangi fayllar (45 ta)

```text
src/
  app/
    globals.css                                   ← MODIFY (tokenlar)
  components/
    ui/
      Button.tsx                                  NEW
      IconButton.tsx                             NEW
      Badge.tsx                                  NEW
      Card.tsx                                    NEW
      Container.tsx                               NEW
      Section.tsx                                 NEW
      SectionHeading.tsx                          NEW
      Prose.tsx                                   NEW
      Field.tsx                                   NEW  (label + hint + error)
      Input.tsx                                   NEW
      Select.tsx                                  NEW
      Textarea.tsx                                NEW
      Checkbox.tsx                                NEW
      Chip.tsx                                    NEW
      FilterBar.tsx                               NEW
      Breadcrumbs.tsx                             NEW
      EmptyState.tsx                              NEW
      ErrorState.tsx                              NEW
      StatsBand.tsx                               NEW
      Skeleton.tsx                                NEW
      Dialog.tsx                                  NEW  (fokus trap, scroll lock) — bosqich 5
      Accordion.tsx                               NEW  — bosqich 5
      Tabs.tsx                                    NEW  — bosqich 5
      Toast.tsx                                   NEW  — bosqich 5
      Honeypot.tsx                                NEW  — bosqich 5
    layout/
      HeaderActions.tsx                           NEW  (CTA + telefon)
      MobileNav.tsx                               NEW  (drawer: fokus trap)
      HeaderClientShell.tsx                       NEW  (faqat mount kerak bo'lganda 'use client')
    sections/
      PageHero.tsx                                NEW  (3 variant: light | primary | media)
      CtaBand.tsx                                 NEW
      FaqSection.tsx                              NEW
      ProcessTimeline.tsx                         NEW
      FeatureGrid.tsx                             NEW
      ContactStrip.tsx                            NEW
    cards/
      DirectionCard.tsx                           NEW
      TariffCard.tsx                              NEW
      ClinicCard.tsx                              NEW
      ReviewCard.tsx                              NEW
      FeaturedReview.tsx                          NEW
      ArticleCard.tsx                             NEW
      TeamCard.tsx                                NEW
    forms/
      LeadFormFields.tsx                          NEW  (mantiq LeadForm.tsx da qoladi)
      B2BFormFields.tsx                           NEW
  tests/unit/
      design-tokens.test.ts                       NEW  (token pariteti guard)
      component-contract.test.tsx                 NEW  (data-testid shartnomasi)
```

**Jami:** 20 (`ui`) + 3 (`layout`) + 6 (`sections`) + 7 (`cards`) + 2 (`forms`) + 2 (`tests`) = **40** yangi fayl + bosqich 5 da qo'shiladigan 5 primitiv (`Dialog`, `Accordion`, `Tabs`, `Toast`, `Honeypot`) = **45**.

### 9.2. O'zgartiriladigan fayllar (23 majburiy + 5 ixtiyoriy)

| Fayl | O'zgarish |
|---|---|
| `src/app/globals.css` | Uch qatlamli tokenlar, `@theme inline` mapping, fokus, `reduced-motion`, `ko` line-height, `Pretendard` olib tashlash |
| `src/app/layout.tsx` | `Plus Jakarta Sans` (`latin`, `cyrillic`), og'irliklar `400/500/600/700` |
| `src/app/[lang]/layout.tsx` | Skip link + `<main id="main">`; `Footer` ga faqat `settings` prop (yangi DB so'rov **qo'shilmaydi**) |
| `src/components/layout/Header.tsx` | Qismli (partial) rewrite: tokenlar, 8 nav, CTA+telefon, mobil drawer |
| `src/components/layout/Footer.tsx` | 4 ustun, ish vaqti, `h2` semantikasi |
| `src/components/layout/FloatingWidget.tsx` | `Dialog`/`aria-expanded` fokus boshqaruvi, mobil "call" |
| `src/components/layout/LanguageSwitcher.tsx` | Soft navigatsiya (`usePathname` + `router.replace`) |
| `src/components/forms/LeadForm.tsx` | `Field` primitivlari, `aria-live`, tokenlar (mantiq **o'zgarmaydi**) |
| `src/components/forms/LeadModal.tsx` | `Dialog` primitivi (fokus trap, scroll lock) |
| `src/components/forms/TurnstileWidget.tsx` | Xato holati (audit `BUG-09`) — **[T] bosqich 5** |
| `src/components/public/B2BPartnerForm.tsx` | Primitivlarga ko'chirish |
| `src/components/public/TreatmentFinder.tsx` | `Select`/`Button`, `h2` semantikasi (birinchi `select` = direction **saqlanadi**) |
| `src/components/public/ClinicsMarquee.tsx` | `aria-hidden` ikkinchi track, `reduced-motion`, `focus-within` pauza |
| `src/components/public/ReviewsCatalog.tsx` | `FilterBar`, `ReviewCard`, `ImageLightbox` klaviatura |
| `src/components/public/LibraryCatalog.tsx` | `FilterBar`, `ArticleCard`, `Tabs` |
| `src/components/public/FaqAccordion.tsx` | `Accordion` primitivi |
| `src/components/public/CertificateGallery.tsx` | `Card` + `Image` `sizes` _(ixtiyoriy)_ |
| `src/components/public/ImageLightbox.tsx` | `Dialog` primitivi, `←/→/Esc`, fokus qaytarish |
| `src/components/public/OpenModalButton.tsx` | `Button` (`data-testid="modal-trigger"` **[T]** qo'shiladi) _(ixtiyoriy)_ |
| `src/components/public/HomeHeroActions.tsx` | `Button` variantlari _(ixtiyoriy)_ |
| `src/app/[lang]/page.tsx` | 12 seksiya, `PageHero tone="primary"`, `StatsBand`, `FaqSection` |
| `src/app/[lang]/{directions,tariffs,library,reviews,about,partners,contact,privacy}/page.tsx` (8 fayl) | `PageHero`, kartochka komponentlari |
| `src/app/[lang]/directions/[slug]/page.tsx` | `PageHero tone="media"`, sticky aside, JSON-LD tuzatish |
| `src/app/[lang]/library/[slug]/page.tsx` | `PageHero tone="media"`, `Prose`, JSON-LD tuzatish |
| `src/app/[lang]/error.tsx` | `ErrorState` |
| `src/app/[lang]/not-found.tsx` | `EmptyState` |

**Jami:** `app/` — 13 ta (`globals.css`, `layout.tsx`, `[lang]/layout.tsx`, `[lang]/page.tsx`, 8 katalog sahifasi, 2 detal sahifasi, `error.tsx`, `not-found.tsx`; `globals.css` va `layout.tsx` `app/` ildizida); `components/` — 19 ta (layout 4, forms 3, public 12). **23 tasi majburiy, 5 tasi ixtiyoriy** (`LanguageSwitcher`, `CertificateGallery`, `OpenModalButton`, `HomeHeroActions`, `TreatmentFinder` — oxirgi ikkisiga faqat uslub tegadi).

### 9.3. Tegilmaydigan fayllar (qat'iy)

```text
src/app/api/**                 src/middleware.ts
prisma/**                      src/messages/*.json (mavjud kalitlar)
src/app/admin/**               src/components/admin/**
src/tests/e2e/**               src/next.config.ts           src/package.json
```

**`src/lib/**` haqida aniqlik:** biznes mantiq (validatsiya, rate-limit, auth, telegram, turnstile, seo) **o'zgarmaydi**. Faqat **yangi sof util** qo'shish mumkin (`lib/i18n-helpers.ts` ga `formatPrice` — 14.1/L4); mavjud funksiyalarning imzosi va xatti-harakati tegmasdan qoladi. `src/lib/**` ni "butunlay tegmaslik" ro'yxatiga qo'yish noto'g'ri bo'lardi, chunki `formatPrice` shu yerda yashashi kerak.

---

## 10. Responsive spetsifikatsiya

### 10.1. Breakpointlar (KMB, Tailwind 4 defaultlari bilan mos)

| Nom | Min-width | Qurilma | Ustunlar (grid) |
|---|---|---|---|
| `xs` | 0 | Mobil | 1 |
| `sm` | 640px | Katta mobil | 1 (kartochkalar), 2 (kichik kartalar) |
| `md` | 768px | Planshet | 2 |
| `lg` | 1024px | Noutbuk | 3 (nav ko'rinadi) |
| `xl` | 1280px | Desktop | 3–4 |
| `2xl` | 1536px | Keng desktop | konteyner `1200px` da qoladi, gutter o'sadi |

**[T]** Tailwind default breakpointlari saqlanadi — referensning `600/768/992/1200/1400` qiymatlari **[?]** tasdiqlanmagan, va yangi custom breakpoint qo'shish utility klasslarni kutilmaganda o'zgartiradi.

### 10.2. Tipografika va spacing (fluid)

| Element | Mobil (≤639) | Planshet (768) | Desktop (≥1280) |
|---|---|---|---|
| Display | 36px | 48px | 64px |
| H1 | 30px | 36px | 44px |
| H2 | 24px | 28px | 32px |
| Body | 16px | 16px | 17px (**[T]** ixtiyoriy, `ko` uchun 17px majburiy) |
| Seksiya vertical padding | 48px | 72px | 96px |
| Konteyner gutter | 16px | 24px | 40px |
| Header balandligi | 64px | 72px | 88px |
| Floating widget | 56px (o'ng past) | 56px | 56px |

### 10.3. Komponent xulq-atvori (breakpoint bo'yicha)

| Komponent | Mobil | `md` | `lg+` |
|---|---|---|---|
| Header nav | drawer (to'liq ekran, fokus trap) | drawer | gorizontal, 8 element |
| Language switcher | drawer ichida 4 ta tugma | kompakt dropdown | segment guruh |
| Tariff kartalar | 1 ustun, vertikal scroll | 2 ustun | 4 ustun |
| Direction grid | 1 | 2 | 3 |
| Treatment finder | ustma-ust `select`lar | 2 ustun | 3 ustun + tugma |
| Footer | 1 ustun, akkordeon (ixtiyoriy) | 2 ustun | 4 ustun |
| Sticky aside (direction detail) | pastda `sticky bottom-0` CTA bar (**[T]**) | statik | sticky sidebar |
| Filter bar | tugma → `Dialog` ichida filtrlar | inline | inline |
| Tables (admin) | — | — | o'zgarishsiz |

**[T] Mobil "sticky CTA bar"** (direction detail, tariffs): balandlik 64px + `env(safe-area-inset-bottom)`, `z-50`, faqat `<lg` da. Bu KMB ning eng katta UX yaxshilanishi: mobil foydalanuvchi narx sahifasida doim "Maslahat" tugmasini ko'radi.

---

## 11. Animatsiya va interaksiya spetsifikatsiyasi

### 11.1. Tamoyil

| Qoida | Qiymat |
|---|---|
| Byudjet | Bir sahifada **bitta** "orchestrated" moment (hero reveal). Qolganlar — mikro-interaksiya |
| Davomiylik | 120ms (hover/fokus) / 200ms (ochilish) / 320ms (modal) / 640ms (reveal) |
| Easing | `cubic-bezier(.16,1,.3,1)` (kirish), `cubic-bezier(.25,.46,.45,.94)` (chiqish) |
| Xususiyat | `transform`, `opacity` — **faqat** (layout thrash yo'q) |
| `prefers-reduced-motion` | `transition-duration: 0.01ms`, `animation` o'chiriladi, marquee statik |
| Cheksiz animatsiya | **[T] Ruxsat etilmaydi** (marquee bundan mustasno, lekin `hover`/`focus-within` da majburiy pauza) |

### 11.2. Mikro-interaksiyalar jadvali

| Element | Trigger | Harakat | Davomiylik |
|---|---|---|---|
| `Button` (primary) | hover | `background-color` `action → action-hover` | 120ms |
| `Button` | active | `transform: translateY(1px)` | 120ms |
| `Button` (submit) | loading | spinner + `aria-busy="true"`, matn saqlanadi | — |
| `Card` (interactive) | hover | `border-color` + `shadow-sm → shadow-md` (rang o'zgarmaydi) | 200ms |
| `Card` | focus-visible | halqa + bir xil hover holati | 120ms |
| `Input` | focus | `border-color: action` + halqa | 120ms |
| Nav link | hover | `color: primary`, pastdan 2px chiziq `scaleX(0→1)` | 200ms |
| Nav (active) | — | chiziq `scaleX(1)`, `aria-current="page"` | — |
| Accordion | toggle | `grid-template-rows 0fr → 1fr` (balandlik animatsiyasi, layout-safe) | 200ms |
| Modal | open | backdrop `opacity 0→1`, panel `translateY(8px) scale(.98) → 1` | 320ms |
| Modal | close | teskari, fokus qaytadi | 200ms |
| Language switch | click | `router.replace` (sahifa almashinuvi) — **spinner yo'q** | — |
| Toast | appear | `translateY(-8px) → 0` | 200ms |
| Marquee | scroll | 24s linear (mavjud) + `:hover`/`:focus-within` pauza | — |
| Reveal (hero) | mount | `opacity 0→1`, `translateY(12px)→0`, 80ms stagger, **3 elementdan ko'p emas** | 640ms |
| Sticky aside | scroll | `sticky` — animatsiya yo'q | — |
| Load more | click | yangi kartalar `opacity 0→1` (100ms) | 200ms |

### 11.3. Amalga oshirish qoidalari

| Mavzu | Qoida |
|---|---|
| CSS birinchi | Tailwind `transition-*`, `group-hover:*`; JS animatsiya faqat modal/slide uchun |
| `animation` vs `transition` | Kirish/chiqish — `transition` + holat klasslar; marquee — `@keyframes` |
| `will-change` | Faqat modal panelida, `<Dialog>` ochilishida |
| Scroll animatsiyalar | **[T] Yo'q** (fade-in-on-scroll generic AI naqsh; `frontend-design` tavsiyasi) |
| `View Transitions` | **[T] Bosqich 6, ixtiyoriy** (`experimental.viewTransition`) — riskli, alohida ticket |
| Avtomatik karusel | **[T] Yo'q** (foydalanuvchi boshqaradi) |
| His-tuyg'u | Motion foydalanuvchi harakatiga javob bo'lishi kerak — "nav-bardan to'kilish" kabi scroll triggerlar o'chiriladi |

---

## 12. Accessibility va SEO

### 12.1. a11y talablari (WCAG 2.2 AA)

| # | Talab | Hozirgi holat | Bosqich |
|---|---|---|---|
| A1 | Kontrast: oddiy matn ≥4.5:1, katta matn ≥3:1 | **[F]** `#64748B` oq fonda ≈4.8:1 ✅; `#FEF9C3` + `#1E293B` yuqori ✅; `#0088cc` (Telegram) oq matn ≈**3.9:1** ❌ **[Fz]**; `#059669` + oq matn ≈**3.8:1** ❌ **[Fz]** | 4 |
| A2 | Fokus ko'rinishi (`:focus-visible`) | **[F]** global emas | 1 |
| A3 | Klaviatura bilan to'liq navigatsiya (modal/**lightbox**/drawer) | **[F]** fokus trap yo'q | 2, 5 |
| A4 | Skip link (`main`) | **[F]** yo'q | 2 |
| A5 | Heading ierarxiyasi (h1 → h2 → h3, sakrash yo'q) | **[F]** 2 joyda buzilgan | 3, 4 |
| A6 | `aria-live` (forma natijasi, filtr sanoq) | **[F]** qismli | 5 |
| A7 | Forma: `label` + `htmlFor`, `aria-describedby` (hint + error), `aria-invalid` | **[F]** `label` bor, `aria-describedby` yo'q | 5 |
| A8 | `prefers-reduced-motion` | **[F]** yo'q | 1 |
| A9 | Rasm `alt` (ma'noli / dekorativ `alt=""`) | **[F]** bor, marquee nusxasida takror | 3 |
| A10 | `iframe` (xarita) `title` | **[?]** tekshirilmagan | 4 |
| A11 | Til atributlari: `<html lang>` (sync mavjud), `lang` inline parchalarda | **[F]** `HtmlLangSync` bor | 6 |
| A12 | 44×44px tegish zonalari (mobil) | **[F]** `min-h-[44px]` ba'zi joylarda | 1 |
| A13 | Matn kattalashtirish 200% da buzilmaslik | **[?]** test kerak | 6 |
| A14 | Emoji bayroqlar → ikonka/tekst (ekran o'quvchi) | **[F]** contact, reviews | 4 |

### 12.2. SEO ro'yxati

| # | Element | Harakat |
|---|---|---|
| S1 | `buildPageMetadata` (canonical + hreflang + x-default) | **Saqlanadi** **[F]** `src/lib/seo.ts` |
| S2 | `twitter` kartasi | **[T]** Qo'shiladi (audit `SEO-02`) |
| S3 | `FAQPage` JSON-LD | Faqat `faqs.length > 0` **[T]** |
| S4 | `BreadcrumbList` JSON-LD | **[T]** Katalog va detal sahifalarda |
| S5 | `Article` JSON-LD | `description`, `author`, `mainEntityOfPage` qo'shiladi |
| S6 | `ItemList` (directions, tariffs, library) | **[T]** Qo'shiladi |
| S7 | H1 har sahifada **bitta** | **[T]** `PageHero` orqali majburlanadi |
| S8 | `sitemap.ts` | **Saqlanadi** (marshrutlar o'zgarmaydi) |
| S9 | Rasm `og:image` (1200×630) | **[F]** `og-default.png` mavjud |
| S10 | `robots.ts` | **Saqlanadi** |
| S11 | `/admin` `noindex` | **[T]** Admin layout'ga (audit `SEO-03`) — **admin fayllari tegilsa**, alohida ruxsat kerak |

---

## 13. Ishlash (Performance)

| # | Muammo (audit ID) | Redesign ta'siri | Chora |
|---|---|---|---|
| P1 | `PERF-01`: barcha sahifalar `force-dynamic`, nol kesh | Redesign keshni yaxshilamaydi, lekin **og'irlashtirmaydi** | **[T]** Redesign doirasida `dynamic` o'zgartirilmaydi (alohida ticket) |
| P2 | Klient bundle: `globals.css` o'sadi (tokenlar ~120 qator) | ~3–4 KB gzip; utility'lar bir xil | Qabul qilinadi |
| P3 | `next/font` — yangi oila (`Plus Jakarta Sans`) | `latin` + `cyrillic` subset, `display: swap`, preload `false` `ko` uchun | **[T]** Faqat kerakli og'irliklar (400/500/600/700) |
| P4 | `next/image` `sizes` | Kartochkalarda to'g'ri `sizes` (`(min-width:1024px) 33vw, 100vw`) | **[T]** |
| P5 | LCP rasm (hero) | `priority` + `fetchPriority="high"`, `<Image>` bilan | **[T]** |
| P6 | Marquee ikki nusxa | `aria-hidden` + `will-change` yo'q; rasm `loading="lazy"` | **[T]** |
| P7 | DB so'rovlari | Yangi seksiyalar **mavjud so'rovlarga** tayanadi (yangi query faqat footer yo'nalishlari uchun, `isActive` + `take:6`) | **[T]** |
| P8 | JS: `LeadForm` 585 qator | `Field` primitivlariga bo'lish bundle'ni **kamaytiradi** (dublikat klasslar olib tashlanadi) | **[T]** |
| P9 | Polifill/animatsiya kutubxonasi | **Kutubxona qo'shilmaydi** (GSAP/Framer Motion yo'q — CSS yetadi) | **[T]** |
| P10 | Lighthouse maqsad | Mobil ≥85, Desktop ≥90 (TZ talabi **[F]**) | **[?]** Deploydan keyin o'lchanadi |

---

## 14. To'rt til bilan moslik

### 14.1. Til-spetsifik muammolar

| # | Muammo | Dalil | Chora |
|---|---|---|---|
| L1 | `uz` matnlari eng qisqa, `ru` eng uzun (~30% uzunroq) | **[F]** `messages/ru.json` hajmi `uz.json` dan kattaroq | Tugma/nav uchun `min-w` + `text-wrap: balance`; nav'da 3 ta element + CTA sig'adigan `lg` balandlik |
| L2 | `ko` — CJK: line-height va shrift boshqacha | **[F]** `Noto_Sans_KR` `layout.tsx` da | `[lang="ko"]` selektori orqali `line-height: +0.05`, `word-break: keep-all` |
| L3 | Sarlavha uzunligi 4 tilda har xil | **[F]** `LG`/hero matnlari `uz` 60 belgi, `ru` 85 | Display `clamp()` + `max-w-[16ch]` … **[T]** `text-wrap: balance`, kartochkalarda `line-clamp-3` |
| L4 | Raqam/valyuta formatlash | **[F]** `formatLocalizedDate` mavjud, narx formatlash yo'q | **[T]** `Intl.NumberFormat(locale)` helper (yangi util, `lib/i18n-helpers.ts` ga qo'shiladi — bosqich 4) |
| L5 | `Pseudo-localization` testi yo'q | **[F]** | **[T]** Bosqich 6: `ru`/`ko` da 100% matn uzunligi tekshiruvi |
| L6 | Yangi matn kerak bo'ladi (FAQ, breadcrumb, filtr label) | — | **[T]** 4 tilga **qo'shiladi** (mavjud kalitlar o'zgarmaydi) — 14.2 |

### 14.2. Yangi tarjima kalitlari (tavsiya, 4 tilga birdek)

| Kalit yo'li | `uz` namunasi | Izoh |
|---|---|---|
| `common.breadcrumbHome` | `Bosh sahifa` | Breadcrumb ildizi |
| `common.readMore` | `Batafsil` | Karta CTA |
| `common.clearFilters` | `Filtrlarni tozalash` | FilterBar |
| `home.statsTitle` | `Ishonchli raqamlar` | StatsBand sarlavhasi |
| `home.faqTitle` / `home.faqDesc` | `Ko'p beriladigan savollar` | Bosh sahifa FAQ |
| `home.featuredReviewTitle` | `Bemorlar fikri` | Featured sharh |
| `footer.workHoursTitle` | `Ish vaqti` | Footer |
| `footer.directionsTitle` | `Yo'nalishlar` | Footer 2-ustun |
| `forms.fieldRequired` | `majburiy` | `aria` matn |
| `forms.stepProgress` | `{step} / {total}-qadam` | Progress indikator |
| `ui.loading` / `ui.retry` | `Yuklanmoqda` / `Qayta urinish` | Umumiy |

**[T] Qoida:** har bir kalit **4 tilda bir vaqtda** qo'shiladi; `tests/unit/m1.test.ts` dagi paritet testi (agar mavjud bo'lsa) buzilmasligi tekshiriladi **[?]**.

### 14.3. Shrift va raqamlar

| Til | Shrift | Line-height | Harf oraliq | Matn yo'nalishi |
|---|---|---|---|---|
| `uz` | Plus Jakarta Sans | 1.65 | `0` | LTR |
| `ru` | Plus Jakarta Sans | 1.65 | `0` | LTR |
| `en` | Plus Jakarta Sans | 1.65 | `0` | LTR |
| `ko` | Noto Sans KR | 1.75 | `-0.01em` | LTR (CJK) |

**[T] `ru` uchun** bosh harfli sarlavhalar (`uppercase`) ehtiyotkorlik bilan: faqat eyebrow'da, `h1` da **yo'q** (kirill bosh harflari keng).

---

## 15. Bosqichma-bosqich yo'l xaritasi

Umumiy qoidalar: **har bir bosqich alohida PR**, oldingi bosqich yashil testlar bilan yopilmaguncha keyingisi boshlanmaydi. Har bosqich boshida `npm --prefix src run typecheck`, `lint`, `test` — **[F]** `package.json` skriptlari.

### 15.1. Bosqichlar umumiy jadvali

| # | Bosqich | Fayllar (manba: 9.1 / 9.2) | Bog'liqlik | Kutilayotgan effekt |
|---|---|---|---|---|
| 1 | Dizayn asosi (tokenlar, tipografika, globals, primitivlar) | modify: `globals.css`, `app/layout.tsx`; new: `ui/` (Button, IconButton, Badge, Card, Container, Section, SectionHeading, Field, Input, Select, Textarea, Checkbox, Chip, Prose, Skeleton) + 2 test | — | Tokenlar, fokus, `reduced-motion`, primitivlar API si |
| 2 | Global layout (Header, nav, mobil menyu, Footer, FAB, CTA) | modify: `[lang]/layout.tsx`, `Header`, `Footer`, `FloatingWidget`, `LanguageSwitcher`; new: `layout/{HeaderActions,MobileNav,HeaderClientShell}`, `sections/ContactStrip` | 1 | Barcha sahifalarda yangi qobiq; `partners` nav'da |
| 3 | Bosh sahifa | modify: `[lang]/page.tsx`, `public/{TreatmentFinder,ClinicsMarquee,HomeHeroActions}`; new: `sections/{PageHero,CtaBand,FaqSection,ProcessTimeline,FeatureGrid}`, `cards/{DirectionCard,TariffCard,ReviewCard,FeaturedReview,ArticleCard,ClinicCard}`, `ui/StatsBand` | 1, 2 | Eng katta vizual o'zgarish (hero, stats, journey, FAQ) |
| 4 | Ichki shablonlar (directions, tariffs, reviews, library, articles, about, contact, partners, privacy, error/404) | modify: 12 `page.tsx` + `ReviewsCatalog`, `LibraryCatalog`, `FaqAccordion`, `CertificateGallery`, `B2BPartnerForm`; new: `ui/{Breadcrumbs,FilterBar,EmptyState,ErrorState}`, `cards/TeamCard` | 1, 2 (kartochkalar 3 dan) | Bir xil `PageHero` + izchil katalog |
| 5 | Formalar va interaksiyalar (lead form, modal, validatsiya, animatsiya, feedback) | modify: `LeadForm`, `LeadModal`, `TurnstileWidget`, `ImageLightbox`, `OpenModalButton`; new: `ui/{Dialog,Accordion,Tabs,Toast}`, `forms/{LeadFormFields,B2BFormFields}`, `ui/Honeypot` | 2, 3, 4 | Fokus boshqaruvi, `aria-live`, konversiya |
| 6 | QA (4 til, responsive, a11y, SEO, perf, regressiya) | 0–3 modify (faqat aniqlangan nuqsonlar) | 1–5 | Yopilish va o'lchovlar |

---

### 15.2. Bosqich 1 — Dizayn asosi

**Maqsad:** tokenlar, tipografika, global CSS va primitivlar. **Hech qanday sahifa komponenti o'zgarmaydi** (faqat primitivlar ustida `.tsx` fayllari yaratiladi).

| Element | Tafsilot |
|---|---|
| **O'zgaradigan fayllar** | `src/app/globals.css`, `src/app/layout.tsx` |
| **Yangi fayllar** | `components/ui/{Button,IconButton,Badge,Card,Container,Section,SectionHeading,Field,Input,Select,Textarea,Checkbox,Chip,Prose,Skeleton}.tsx` (15), `tests/unit/design-tokens.test.ts`, `tests/unit/component-contract.test.tsx` |
| **Ta'sirlangan komponentlar** | Yo'q — yangi primitivlar hali ishlatilmaydi; faqat `globals.css` tokenlari va shrift almashadi |
| **Bog'liqlik** | — |
| **Vazifalar** | 1) `:root` primitivlari + `@theme inline` mapping (6-bo'lim) 2) `--kmb-header-h` o'zgaruvchisi (mobil `64px` / `lg` `88px`) 3) `:focus-visible` global halqa 4) `@media (prefers-reduced-motion: reduce)` 5) `[lang="ko"] { line-height: 1.75 }` 6) `Pretendard` ni stack'dan olib tashlash va `Plus Jakarta Sans` qo'shish 7) `layout.tsx` da `Plus_Jakarta_Sans` (latin+cyrillic, `400/500/600/700`) 8) `Button`/`IconButton`/`Field`/`Input`/`Select`/`Textarea`/`Checkbox` 9) `design-tokens.test.ts` — token nomlari `globals.css` da mavjudligini statik tekshiruv 10) `component-contract.test.tsx` — kutilgan `data-testid` ro'yxati hujjatlashtirilganini tekshiruv |
| **Risklar** | `@theme inline` da `clamp()` bilan mapping Tailwind 4 da ishlamasligi mumkin → **[?]** aktiv tokenlar uchun oddiy qiymatlar, `clamp()` faqat utility klasslarda (`text-[var(--kmb-fs-h1)]`). `next/font` da `Plus Jakarta Sans` og'irligi mavjudligi **[?]** |
| **Qabul mezonlari** | `globals.css` da 6.1–6.4 jadvallaridagi tokenlarning **100%** mavjud; Lighthouse a11y regressiyasi yo'q; `typecheck`/`lint`/`test` yashil; hech qanday sahifa ko'rinishi **o'zgarmagan** (regressiya skrinshotlari bir xil) |
| **Testlash** | `npm run typecheck`, `npm run lint`, `npm run test`; `tests/e2e/tier1-public-pages.spec.ts` — barcha sahifalar ochilishi |

---

### 15.3. Bosqich 2 — Global layout

**Maqsad:** Header, navigatsiya, mobil menyu, Footer, floating widget, global CTA.

| Element | Tafsilot |
|---|---|
| **O'zgaradigan fayllar** | `src/app/[lang]/layout.tsx`, `components/layout/{Header,Footer,FloatingWidget,LanguageSwitcher}.tsx` |
| **Yangi fayllar** | `components/layout/HeaderActions.tsx`, `components/layout/MobileNav.tsx`, `components/sections/ContactStrip.tsx` |
| **Ta'sirlangan komponentlar** | `OpenModalButton` (CTA trigger bo'lib qoladi), `LeadModalProvider` |
| **Bog'liqlik** | Bosqich 1 (Button, IconButton, Dialog ichki qismi) |
| **Vazifalar** | 1) `Header` — `h-[var(--kmb-header-h)]`, 8 nav element (`partners` qo'shiladi), `aria-current`, hover chiziq 2) `HeaderActions` — telefon (`tel:` + `Phone` ikonka) + "Bepul maslahat" 3) `MobileNav` — drawer `role="dialog"`, fokus trap, `Esc`, tana scroll lock, trigger `aria-expanded` **saqlanadi** 4) Footer — 4 ustun (brend, nav havolalari, ish vaqti `work_hours_*`, aloqa) — **yangi DB so'rovsiz** 5) FloatingWidget — `aria-expanded` trigger, fokus qaytarish 6) `LanguageSwitcher` — soft navigatsiya 7) `layout.tsx` — skip link `#main` + `<main id="main">` 8) E2E locator mosligi: `header nav a`, CTA matni (4 tilda: `Bepul maslahat` / `Бесплатная консультация` / `Free Consultation` / `무료 상담`) **o'zgarmaydi** |
| **Risklar** | Locator `header button[aria-expanded]` / drawer — `mobile-menu-toggle` `aria-label` saqlanishi shart. `router.replace` bilan locale almashganda `next-intl` konteksti yangilanmasligi **[?]** |
| **Qabul mezonlari** | `tier1-i18n-shell.spec.ts`, `tier3-pairwise-interactions.spec.ts` (nav/drawer ssenariylari) yashil; drawer ochilganda fokus drawer ichida qoladi va `Esc` da trigger'ga qaytadi; 4 tilda nav 1 qatorda sig'adi (`lg`) |
| **Testlash** | `npm run test:e2e -- tier1-i18n-shell tier3-pairwise-interactions`; klaviatura qo'lda testi (Tab/Shift+Tab/Esc) |

---

### 15.4. Bosqich 3 — Bosh sahifa

**Maqsad:** `home` 12 seksiyasi.

| Element | Tafsilot |
|---|---|
| **O'zgaradigan fayllar** | `src/app/[lang]/page.tsx`, `components/public/{TreatmentFinder,ClinicsMarquee,HomeHeroActions}.tsx` |
| **Yangi fayllar** | `components/sections/{PageHero,CtaBand,FaqSection,ProcessTimeline,FeatureGrid}.tsx`, `components/cards/{DirectionCard,TariffCard,ReviewCard,ArticleCard,ClinicCard}.tsx`, `components/ui/StatsBand.tsx` |
| **Bog'liqlik** | 1, 2 |
| **Vazifalar** | 1) `HomeHero` (chapga tekis, 2 CTA, rasm o'ngda, eyebrow = `heroBadge`) 2) `StatsBand` (`settings.stats`) 3) `FeatureGrid` (6 advantage, `lucide` ikonkalar) 4) `TreatmentFinder` — `h2`, birinchi `select` = direction (**shartnoma**) 5) `DirectionCard` grid 6) `ProcessTimeline` (5 qadam; chiziq scroll bilan to'ladi — `reduced-motion` da statik) 7) `TariffCard` (`data-testid="tariff-card"` **saqlanadi**) 8) `ClinicsMarquee` (ikkinchi track `aria-hidden`) 9) `FeaturedReview` + 3 `ReviewCard` 10) `ArticleCard` ×3 11) `CtaBand` + compact `LeadForm` (`sourcePage="home-tariffs"` **saqlanadi**) 12) `FaqSection` (5 savol; mazmun manbai — **[T]** `home.faq*` kalitlari yoki yo'nalishlar `faqs` birlashmasi) |
| **Risklar** | `TreatmentFinder` birinchi `select` tartibi buzilsa `tier1-public-pages` buziladi; `tariff-card` `testid` olib tashlansa 3 spec buziladi; `FaqSection` uchun yangi kontent kerak (madaniy tekshiruv) |
| **Qabul mezonlari** | `tier1-public-pages.spec.ts` (home), `tier2-boundaries-negatives.spec.ts` (home kartochkalari), `tier4-real-world.spec.ts` yashil; bosh sahifada **bitta `h1`**, sakrashsiz ierarxiya; mobil 360px da gorizontal scroll yo'q |
| **Testlash** | `npm run test:e2e -- tier1-public-pages tier2-boundaries-negatives tier4-real-world`; `data-testid` grep tekshiruvi |

---

### 15.5. Bosqich 4 — Ichki shablonlar

**Maqsad:** `directions`, `directions/[slug]`, `tariffs`, `reviews`, `library`, `library/[slug]`, `about`, `contact`, `partners`, `privacy`, `error`, `not-found`.

| Element | Tafsilot |
|---|---|
| **O'zgaradigan fayllar** | 12 `page.tsx` + `error.tsx`, `not-found.tsx`, `components/public/{ReviewsCatalog,LibraryCatalog,FaqAccordion,CertificateGallery,B2BPartnerForm}.tsx` |
| **Yangi fayllar** | `components/ui/{Breadcrumbs,FilterBar,EmptyState,ErrorState,Chip,Prose}.tsx`, `components/cards/{TeamCard,ClinicCard(full)}.tsx` |
| **Bog'liqlik** | 1, 2 (kartochkalar 3 dan qayta ishlatiladi) |
| **Vazifalar** | 1) `PageHero` 9 sahifaga 2) `Breadcrumbs` + `BreadcrumbList` JSON-LD 3) `FilterBar` (reviews, library, directions) 4) `TeamCard` (about) 5) `contact` — emoji → `lucide`, `iframe title`, `tel:` 6) `direction detail` — sticky aside + mobil CTA bar 7) `error`/`not-found` — `ErrorState`/`EmptyState` 8) JSON-LD tuzatishlar (FAQ shartli, `ItemList`) |
| **Risklar** | **Sticky CTA bar** `LeadForm` modalini ochishi — mobil drawer bilan z-index kolliziyasi **[?]**; `ReviewsCatalog` filtrlar `data-testid` lariga tegmaslik |
| **Qabul mezonlari** | `tier1-public-pages.h1` — har sahifada **bitta `h1`**; heading sakrashi yo'q (Playwright outline assert); barcha `data-testid` lar mavjud; 4 tilda sahifa ochiladi |
| **Testlash** | `npm run test:e2e -- tier1-public-pages tier1-i18n-shell tier1-leads-seo` |

---

### 15.6. Bosqich 5 — Formalar va interaksiyalar

**Maqsad:** lead formalar, modal, validatsiya, feedback, animatsiyalar.

| Element | Tafsilot |
|---|---|
| **O'zgaradigan fayllar** | `components/forms/{LeadForm,LeadModal,TurnstileWidget}.tsx`, `components/public/{B2BPartnerForm,ImageLightbox,OpenModalButton}.tsx` |
| **Yangi fayllar** | `components/forms/{LeadFormFields,B2BFormFields}.tsx`, `components/ui/{Dialog,Toast,Accordion,Tabs}.tsx`, `components/ui/Honeypot.tsx` |
| **Bog'liqlik** | 2 (modal global), 3, 4 (joylashtirish) |
| **Vazifalar** | 1) `Dialog` primitivi (fokus trap, `Esc`, backdrop, scroll lock, fokus qaytarish) 2) `LeadModal` → `Dialog` 3) `LeadForm` — `Field` primitivlari, `aria-describedby`, `aria-invalid`, `aria-live="polite"` muvaffaqiyat paneli, `textarea` `maxLength` hisoblagichi 4) Bosqich indikatori (`forms.stepProgress`) 5) `LeadForm` **mantiq o'zgarmaydi**: maydon nomlari `name=`, `id=` (`lead-name`, `lead-phone`…), `honeypot`, `turnstile_token`, `POST /api/leads` payload 6) `B2BPartnerForm` → umumiy primitivlar (mantiq saqlanadi) 7) `ImageLightbox` — `←/→/Esc`, fokus qaytarish 8) Animatsiya: modal 320ms, hover 120ms, marquee pauza 9) `TurnstileWidget` xato holati |
| **Risklar** | Eng katta regressiya riski: `tier1-leads-seo` va `tier3-pairwise-interactions` (forma oqimlari). `advanceLeadFormToStep2` helper "Davom etish" / "Продолжить" / "Continue" / "Next" / "다음" matnlaridan birini topishi shart — tugma matni **o'zgarmaydi** |
| **Qabul mezonlari** | Forma yuborish → muvaffaqiyat paneli → `5000ms` avto reset (**saqlanadi**); 429 → `rateLimited` xabari; klaviatura bilan forma tugatilishi mumkin; `Esc` modalni yopadi va fokus trigger'ga qaytadi; `prefers-reduced-motion` da animatsiya ishlamaydi |
| **Testlash** | `npm run test:e2e -- tier1-leads-seo tier3-pairwise-interactions tier2-boundaries-negatives`; qo'lda: klaviatura oqimi, `prefers-reduced-motion: reduce` |

---

### 15.7. Bosqich 6 — QA

| Element | Tafsilot |
|---|---|
| **O'zgaradigan fayllar** | 0–3 (faqat aniqlangan nuqsonlar) |
| **Bog'liqlik** | 1–5 |
| **Vazifalar** | 1) **4 til matritsa testi:** 11 marshrut × 4 til = 44 sahifa (Playwright parametrlangan) 2) **Responsive:** 360 / 768 / 1024 / 1440 / 1920 3) **a11y:** `@axe-core/playwright` **[?]** (o'rnatish talab — **ruxsat kerak**) yoki qo'lda checklist A1–A14 4) **SEO:** `structured-data` validatsiya, `h1` yagonaligi, sitemap 4 til 5) **Perf:** Lighthouse mobil/desktop (maqsad 85/90) 6) **Regressiya:** `data-testid` va `name=` diff 7) **Kontrast:** barcha yangi rang juftliklari ≥4.5:1 |
| **Risklar** | Yangi test kutubxonasi (`axe-core`) o'rnatilmaydi (taqiqlangan) → qo'lda checklist + Playwright `expect(contrast)` yo'q |
| **Qabul mezonlari** | Barcha tier1–tier4 yashil; 4 til × 11 marshrut = 44 sahifa render; Lighthouse maqsadga erishildi **yoki** aniq "qoldirilgan" ro'yxati hujjatlashtirildi |
| **Testlash** | `npm run test`, `npm run test:e2e`, `npm run build` |

---

## 16. Risklar reyestri

| ID | Risk | Ehtimol | Ta'sir | Aniqlash | Yumshatish |
|---|---|---|---|---|---|
| R1 | E2E locator buzilishi (`data-testid`, `aria-label`, CTA matni) | Yuqori | Yuqori (CI qizil) | `tests/e2e/helpers/locators.ts` | Locatorlar **shartnoma** sifatida muzlatiladi; har bosqichda `grep data-testid` diff; `component-contract.test.tsx` |
| R2 | Forma `name=`/`id=` o'zgarishi (server validatsiya + testler) | O'rta | Yuqori | `tier1-leads-seo`, API Zod sxemasi | `LeadForm` **mantiq** qatlami tegilmaydi, faqat JSX qatlami |
| R3 | Yangi shrift (Plus Jakarta Sans) `ko` da ishlamasligi | O'rta | O'rta | `/ko` da vizual tekshiruv | `Noto Sans KR` fallback → `[lang="ko"]` selektori |
| R4 | `@theme inline` + `clamp()` nomuvofiqligi (Tailwind 4) | O'rta | O'rta | Build xatosi | Aktiv tokenlar oddiy qiymat; `clamp()` — `var()` bilan ishlatiladi |
| R5 | `force-dynamic` bilan `sticky`/animatsiya CLS oshirishi | Past | O'rta | Lighthouse CLS | Reveal faqat `opacity/transform`, balandlik bir xil |
| R6 | Tarjima kalitlari yetishmasligi (yangi seksiyalar) | Yuqori | O'rta | 4 til vizual QA | Kalitlar 4 tilda birga qo'shiladi; fallback `getLocalizedField` tartibi |
| R7 | Custom breakpoint o'zgarishi utility'larni buzishi | O'rta | O'rta | Boshqa sahifalarda dizayn siljishi | Tailwind default breakpointlar **saqlanadi** |
| R8 | Modal fokus trap noto'g'ri → klaviatura "qamalishi" | O'rta | Yuqori (a11y) | Qo'lda Tab testi | `Dialog` primitivi + `Esc`/backdrop chiqish yo'li; test |
| R9 | `LeadForm` 585 qatorni bo'lishda holat yo'qolishi | O'rta | Yuqori | Forma yuborish testi | Avval `LeadFormFields` **ekstraksiyasi**, keyin uslub |
| R10 | Dark mode talabi keyin chiqishi | Past | O'rta | — | Semantic tokenlar tayyor (`--kmb-color-*`), `dark` qatlam keyin qo'shiladi |
| R11 | Referens tokenlarini to'g'ri nusxalash bosimi (brand siljishi) | O'rta | Past | Dizayn review | 5.2 da qaror asoslangan; `#0389DE` **olinmaydi** |
| R12 | Admin UI tokenlar bilan mos kelmasligi (ikki xil ko'rinish) | O'rta | Past | Admin skrinshot | Bosqich 1 da primitivlar, admin keyinroq migratsiya (alohida ticket) |
| R13 | `iframe` xarita CSP/XSS (audit `SEC-06`) | Past | Yuqori | Xavfsizlik review | Redesign doirasida faqat `title`/`loading` qo'shiladi, CSP alohida |
| R14 | `sitemap`/`robots`/meta o'zgarishi SEO sakrashi | Past | Yuqori | Search Console | Marshrutlar va `seo.ts` **o'zgarmaydi** |
| R15 | Vaqt: 6 bosqich bir sprintga sig'masligi | Yuqori | O'rta | Bosqich teglari | 1–2 bosqich mustaqil qiymat beradi (darhol deploy mumkin) |

---

## 17. Qabul mezonlari (acceptance criteria)

### 17.1. Funksional (regressiya yo'q)

| # | Mezon | Tekshirish |
|---|---|---|
| AC1 | 4 til × 11 marshrut ochiladi, `200` | `tier1-public-pages`, `tier1-i18n-shell` |
| AC2 | Lead forma ishlaydi (2 bosqich, honeypot, Turnstile, 429, muvaffaqiyat + reset) | `tier1-leads-seo`, qo'lda |
| AC3 | Modal istalgan sahifadan ochiladi, `Esc`/backdrop yopadi | `tier3-pairwise-interactions` |
| AC4 | Filtrlar (reviews, library) URL holatini saqlaydi (`?category=`) | `tier2-boundaries-negatives` |
| AC5 | Lightbox rasm/video ochadi, `←/→/Esc` ishlaydi | Qo'lda + `main button:has(img)` |
| AC6 | `data-testid` — `tariff-card`, `treatment-finder`, `review-card`, `review-image`, `certificate-thumb` mavjud | `component-contract.test.tsx` |
| AC7 | `TreatmentFinder` birinchi `select` = direction | `tier1-public-pages` |

### 17.2. Vizual / dizayn

| # | Mezon |
|---|---|
| AC8 | `globals.css` da 6-bo'lim tokenlarining **100%** mavjud va hech bir komponentda **yangi inline hex** qo'shilmagan (`grep '#[0-9A-Fa-f]{6}'` diff — bosqich bo'yicha kamayishi) |
| AC9 | Har sahifada **bitta** `h1`, ierarxiya sakrashsiz (`h1→h2→h3`) |
| AC10 | Bosh sahifada "memorable element" bitta: `ProcessTimeline` |
| AC11 | Hero 3 variant (home/catalog/detail) — 9 sahifada bir xil gradient **yo'q** |
| AC12 | Kartochkalar komponentlardan (`DirectionCard`, `TariffCard`, `ReviewCard`, `ArticleCard`) — sahifa fayllarida **inline karta JSX yo'q** |

### 17.3. a11y / SEO / perf

| # | Mezon |
|---|---|
| AC13 | `:focus-visible` barcha interaktiv elementlarda ko'rinadi (klaviatura bilan to'liq o'tish) |
| AC14 | `prefers-reduced-motion: reduce` da barcha animatsiya o'chadi, marquee statik |
| AC15 | Dialog fokus trap + `Esc` + fokus qaytarish (modal, lightbox, drawer) |
| AC16 | Barcha matn kontrastlari ≥4.5:1 (katta matn ≥3:1) — o'lchangan jadval bilan |
| AC17 | Forma maydonlari `aria-describedby`/`aria-invalid` bilan bog'langan; xato matni `role="alert"` |
| AC18 | JSON-LD: `FAQPage` faqat kontent bo'lsa; `BreadcrumbList` katalog/detallarda; `Article` to'liq |
| AC19 | Lighthouse: mobil ≥85, desktop ≥90 (`[?]` deploydan keyin) |
| AC20 | `next build` muvaffaqiyatli, `typecheck`/`lint`/`test` yashil |

---

## 18. Yakuniy tavsiyalar va ustuvorlik

### 18.1. Ustuvorlik matritsasi

| Ustuvorlik | Ish | Sabab | Bosqich |
|---|---|---|---|
| **P0** | Tokenlar + fokus + `reduced-motion` (`globals.css`) | Butun redesign shu poydevorga tayanadi; a11y yuridik risk | 1 |
| **P0** | `Button`/`Field`/`Input` primitivlari | 3 sahifadagi 2 forma va 40+ tugma shu orqali yechiladi | 1 |
| **P0** | Modal/lighbox fokus boshqaruvi | Eng ko'p ishlatiladigan interaksiya (CTA → modal) | 5 |
| **P1** | Header/Footer yangilash (`partners` nav, ish vaqti) | Birinchi taassurot + yo'qotilgan marshrut | 2 |
| **P1** | `PageHero` 9 sahifada | Bir xillikni yo'qotadi, brend ierarxiyasini beradi | 2, 4 |
| **P1** | `DirectionCard`/`TariffCard`/`ReviewCard`/`ArticleCard` | 5 fayldagi dublikatni yo'qotadi | 3, 4 |
| **P1** | Bosh sahifa `StatsBand` + `FaqSection` | Ishonch + konversiya (referensda ikkisi ham bor) **[D]** | 3 |
| **P2** | `ProcessTimeline` "Patient Journey" (memorable element) | Differensiatsiya (KMB ≠ klinika) | 3 |
| **P2** | Mobil sticky CTA bar | Mobil konversiya | 4 |
| **P2** | LanguageSwitcher soft navigatsiya | Tezlik + fokus yo'qolmasligi | 2 |
| **P2** | `Breadcrumbs` + `BreadcrumbList` | SEO + oriyentatsiya | 4 |
| **P3** | `TeamCard`, `FilterBar` qayta ishlatish | Kod sifat | 4 |
| **P3** | `Storybook`/komponent katalogi | **[T] Taklif etilmaydi** (hajm tashqarisida) | — |
| **P3** | Dark mode | Kelajak | — (tokenlar tayyor) |

### 18.2. Implementatsiya modeli uchun ish tartibi (Claude Sonnet 5.5 uchun qisqa qo'llanma)

1. **Hujjatni to'liq o'qi**, keyin `D:\Web-site\src\docs\audits\ANTIGRAVITY-FULL-SITE-AUDIT.md` ning 5–9 bo'limlarini (audit ID lar) ko'r — bu reja ularni takrorlamaydi, ustiga quradi.
2. **Bosqich 1** dan boshlang. Har fayl yaratishdan oldin `glob`/`grep` bilan mavjudligini tekshir. **Har bir `data-testid` va `name=` atributini saqlang.**
3. Har bosqich oxirida: `npm --prefix src run typecheck` → `lint` → `test` → tegishli e2e spec. Yashil bo'lmasa **keyingi bosqichga o'tmang**.
4. Har bosqich alohida commit: `feat(design): phase N — …`.
5. **Taqiqlangan:** `prisma/`, `src/app/api/`, `src/lib/`, `src/middleware.ts`, `src/app/admin/`, `src/components/admin/`, `messages/*.json` mavjud kalitlari, `package.json`, `next.config.ts`, `tests/e2e/**`.
6. **Muammo chiqsa** — reja qiymatini o'zgartirmang, `[?]` deb belgilang va hisobot bering.
7. Kontent qo'shilishi kerak bo'lsa (FAQ, breadcrumb) — 14.2 jadvali bo'yicha **4 tilda** qo'shiladi, va faqat **qo'shish**.

### 18.3. "Birinchi 1000 satr" tavsiyasi

Agar vaqt cheklangan bo'lsa, redesignning 70% qiymatini **faqat 3 ta o'zgarish** beradi:

| # | O'zgarish | Fayl | Effekt |
|---|---|---|---|
| 1 | `globals.css` tokenlar + `Plus Jakarta Sans` + `:focus-visible` | 2 fayl | Butun sayt tipografikasi va fokus |
| 2 | `PageHero` + `Header`/`Footer` | 5 fayl | Har sahifa yangi ko'rinadi |
| 3 | `home` da `StatsBand` + `FaqSection` + `TariffCard`/`DirectionCard` | 6 fayl | Ishonch + konversiya + kod sifat |

### 18.4. Hujjatning o'z cheklovlari (halollik bayoni)

| Narsa | Holat |
|---|---|
| Kod o'zgartirildi? | **Yo'q** |
| Haqiqiy brauzerda ko'rilgan sahifalar soni | **0** — KMB dev server ishga tushirilmagan (implementatsiya bosqichida kerak) **[?]** |
| Lighthouse/real Core Web Vitals | **O'lchanmagan** — hech qanday raqam o'ylab topilmagan |
| Kontrast nisbatlari | **[Fz]** taxminiy hisoblangan (formula), dev serverda o'lchanishi kerak |
| Referens tokenlari (`104px` header, `1265px` konteyner, radiuslar) | **[?]** — hujjatda bor, arxiv HTML matn qidiruvida tasdiqlanmadi (CSS minifikatsiyalangan + `data:` URI) |
| `screenshots/` | Mavjud emas (README da'vosi noto'g'ri) |
| Arxivlar joylashuvi | `D:\Web-site\reference_frontend\reference-singlefile\` — **`src/` repo ichida emas**, git ga qo'shilmagan |
| Yangi kutubxona | **Hech qanday** (GSAP, Framer Motion, Radix, shadcn — tavsiya etilmaydi; Tailwind + CSS yetadi) |
| **Yangi matn (kontent) yozildimi?** | **Yo'q.** Hujjatda `[T]` bilan belgilangan matnlar — **namuna** (`14.2`), haqiqiy tarjima emas. Haqiqiy matnlar kontent egasi (KMB) tomonidan 4 tilda tasdiqlanishi shart **[?]** |
| **Yangi rasm/illustratsiya** | Tavsiya etilmagan; mavjud `public/images/**` (`hero-bg.webp`, `about-office.webp`, `directions/*.webp`, `library/*.webp`, `reviews/*`, `team/*`, `certificates/*`, `clinics/*.svg`) qayta ishlatiladi **[F]** |
| DB/API o'zgarishi | **Yo'q** |
| Tarjima fayllari | **O'zgartirilmagan**; 14.2 da faqat **qo'shilishi** tavsiya etilgan kalitlar ro'yxati |

---

## 19. Ilova: komponent spetsifikatsiyalari va bosqich vazifalari (implementation-grade)

Bu bo'lim — implementatsiya modeli uchun eng amaliy qism: har bir komponentning **holat matritsasi**, **anatomiyasi** va har bosqichning **vazifa jadvali**. Bu yerda berilgan qiymatlar `6-bo'lim` tokenlariga tayanadi.

### 19.1. `Button` — variant × holat matritsasi

Anatomiyasi: `inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--kmb-radius-sm)] font-semibold transition-colors duration-[120ms] focus-visible:outline-none focus-visible:shadow-[var(--kmb-focus-ring)] disabled:pointer-events-none disabled:opacity-50`

| Variant | Fon (default) | Matn | Hover | Active | Fokus | Ishlatilishi |
|---|---|---|---|---|---|---|
| `primary` | `--kmb-raw-blue-600` `#0B6BCB` | `#FFFFFF` (≈5.3:1) | `--kmb-raw-blue-700` `#0959A8` | `translateY(1px)` | halqa 3px 45% | Asosiy CTA ("Bepul maslahat") |
| `secondary` | `#FFFFFF` | `--kmb-raw-navy-900` `#0B3B5C` | `--kmb-raw-surface-50` `#F2F6FA` | `translateY(1px)` | halqa | Ikkilamchi ("Batafsil") |
| `ghost` | `transparent` | `--kmb-raw-blue-700` `#0959A8` | `--kmb-raw-blue-50` `#EAF2FB` | — | halqa | Matnli havola-tugma |
| `on-dark` | `#FFFFFF` | `#0B3B5C` | `#EAF2FB` | — | halqa (oq) | Hero (navy fon) ichida |
| `outline-on-dark` | `transparent` | `#FFFFFF` | `rgba(255,255,255,.12)` | — | halqa (oq) | Hero 2-CTA |
| `danger` | `--kmb-raw-red-600` `#C2372C` | `#FFFFFF` | `#A32E24` | — | halqa | Faqat xavfli amallar (admin) |

**O'lchamlar:** `sm` — `h-9 px-3 text-sm`; `md` (default) — `h-11 px-5 text-base`; `lg` — `h-12 px-6 text-base`.
**Qat'iy qoida:** `min-height: 44px` dan kichik tugma **yo'q** (mobil tegish zonasi); `sm` faqat `pointer: fine` muhitda yoki ikonka-tugma sifatida.

### 19.2. `Field` + `Input` / `Select` / `Textarea`

| Holat | Chegara | Fon | Matn | Qo'shimcha |
|---|---|---|---|---|
| Default | `--kmb-color-border` `#DCE5EC` | `#FFFFFF` | `--kmb-color-fg` | `placeholder: --kmb-color-fg-muted` (5.6:1) |
| Hover | `--kmb-raw-line-300` `#C6D2DB` | `#FFFFFF` | — | — |
| Focus | `--kmb-raw-blue-600` | `#FFFFFF` | — | `box-shadow: 0 0 0 3px rgba(11,107,203,.18)` |
| Error | `--kmb-raw-red-600` | `#FFFFFF` | — | `aria-invalid="true"`, `aria-describedby="<id>-error"` |
| Disabled | `--kmb-color-border` | `--kmb-raw-surface-50` | `--kmb-color-fg-muted` | `cursor: not-allowed` |
| Read-only | `--kmb-color-border` | `--kmb-raw-surface-50` | `--kmb-color-fg` | — |

**Anatomiyasi:** `Field` = `<div>` → `<label htmlFor>` (14px/600, `mb-1.5`) → control → `hint` (12px, `--kmb-color-fg-muted`, `id="<id>-hint"`) → `error` (13px, `--kmb-raw-red-600`, `role="alert"`, `id="<id>-error"`).
**Majburiy:** `text-base` (16px) — iOS Safari'da avtomatik zoom bo'lmasligi uchun; `min-h-11`.

### 19.3. `Dialog` (modal, lightbox, mobil drawer uchun asos)

| Element | Spetsifikatsiya |
|---|---|
| Overlay | `rgba(16,34,46,.55)` + `backdrop-blur-[2px]`, `z-[var(--kmb-z-modal)]` |
| Panel | `rounded-[var(--kmb-radius-lg)] bg-white shadow-[var(--kmb-shadow-lg)]`, `max-w-[480px]` (lead), `max-w-[960px]` (lightbox) |
| Ochilish | overlay `opacity 0→1` (200ms), panel `translateY(8px) scale(.98)→none` (320ms, `--kmb-ease-out`) |
| Yopilish yo'llari | `Esc`; overlay click (faqat `isSubmitting === false`); yopish tugmasi (44×44) |
| Fokus | ochilganda birinchi fokuslanadigan element; `Tab`/`Shift+Tab` panel ichida aylanadi; yopilganda **trigger elementga qaytadi** |
| Scroll | `document.documentElement.style.overflow = 'hidden'` + `paddingRight = scrollbarWidth`, yopilganda **tiklanadi** |
| ARIA | `role="dialog"`, `aria-modal="true"`, `aria-labelledby="<titleId>"`, `aria-describedby` (agar tavsif bo'lsa) |
| `reduced-motion` | animatsiya `0.01ms`, panel darhol ko'rinadi |

### 19.4. `PageHero` — 9 sahifa uchun yagona shablon

| Variant | Fon | Matn | Qachon |
|---|---|---|---|
| `light` | `#FFFFFF` + pastda hairline | `--kmb-color-fg` | Katalog sahifalar (directions, tariffs, library, reviews, about, partners, contact, privacy) |
| `primary` | `--kmb-raw-navy-900` `#0B3B5C` | oq | Bosh sahifa hero |
| `media` | rasm + `linear-gradient(90deg, rgba(11,59,92,.92), rgba(11,59,92,.45))` | oq | Detal sahifalar (direction, article) |

**Anatomiyasi:** `<section>` → `Container` → `Breadcrumbs` (ixtiyoriy) → eyebrow (`text-xs uppercase tracking-[.08em]`, `--kmb-color-action`) → `<h1>` (`--kmb-fs-h1`, `text-balance`) → `<p>` (18px, `max-w-[60ch]`) → `actions` (Button guruhi) → hairline.
**Cheklov:** `h1` **bitta**; `PageHero` ichida boshqa `h1` bo'lmaydi. `media` variantida `<Image priority fetchPriority="high">` va `sizes="100vw"`.

### 19.5. `Header` + `MobileNav` anatomiyasi

| Zona | Desktop (`lg+`) | Mobil |
|---|---|---|
| Chap | Logo (`logo-dark.svg`, `h-8`), `Link href="/"` | Logo `h-7` |
| Markaz | `<nav aria-label="Asosiy">` → 8 `Link`, `gap-6`, `text-[15px] font-medium`, `aria-current="page"` | — |
| O'ng | Telefon (`tel:`, `hidden xl:flex`, `Phone` 16px) · CTA `Button md` · `LanguageSwitcher` · mobil toggle (`lg:hidden`, `data-testid="mobile-menu-toggle"`, `aria-label` = `nav.openMenu`, `aria-expanded`) | CTA `IconButton` (ixtiyoriy) · toggle |
| Scroll holati | `scrollY > 8` → `shadow-[var(--kmb-shadow-sm)]` (200ms) | — |
| Drawer | — | `role="dialog" aria-modal="true"`, `100dvh`, o'ngdan `translateX(100%)→0` (280ms), nav ro'yxati 18px, pastda 2×2 til tugmalari, pastda to'liq kenglikdagi CTA |
| Fokus | — | trap + `Esc` + yopilganda toggle'ga qaytish |
| `body` scroll | — | drawer ochiq: `overflow: hidden` |

**[F] Saqlanadigan shartnomalar:** `header nav a` mavjudligi; CTA matni 4 tilda (`Bepul maslahat` / `Бесплатная консультация` / `Free Consultation` / `무료 상담`); `aria-expanded` drawer trigger'da; `LanguageSwitcher` havolalari `href="/{locale}"` yoki `/{locale}/...` ko'rinishida (locator shunga tayanadi).

### 19.6. `ProcessTimeline` ("Patient Journey") — brend elementi

| Xususiyat | Spetsifikatsiya |
|---|---|
| Tuzilma | `<ol>` → 5 × `<li>`; har biri: `icon` (24px, `--kmb-color-action`), `index` (40px doira, `--kmb-raw-blue-50` fon, `--kmb-raw-navy-900` matn), `h3` (18px/600), `p` (15px, `--kmb-color-fg-muted`) |
| Chiziq | Chapda vertikal `2px` chiziq (`--kmb-color-border`); faol qism `--kmb-color-action` (scroll bo'lsa `scaleY`, `reduced-motion` da to'liq) |
| Joylashuv | Barcha breakpointlarda **chap rail** (o'zgaruvchan emas) — CJK/RTL muammosiz |
| Bo'shliq | `li` orasida `--kmb-space-6` (32px), mobil `--kmb-space-5` (24px) |
| Semantika | Raqamlar **haqiqiy ketma-ketlik** bo'lgani uchun `aria-hidden` emas, lekin ekran o'quvchi uchun `<span class="sr-only">1-qadam:</span>` |
| Nima uchun | KMB ning yagona "memorable" vizual elementi; referensda bu naqsh **yo'q** (u klinika, KMB — koordinator) |

### 19.7. `TariffCard` / `DirectionCard` / `ReviewCard` / `ArticleCard` — kontrakt

| Karta | Majburiy `data-testid` | Sarlavha tegi | Rasm | CTA |
|---|---|---|---|---|
| `TariffCard` | `tariff-card` (root) | `h3` | yo'q | `OpenModalButton` (`sourcePage` prop) |
| `DirectionCard` | — (ixtiyoriy `direction-card`) | `h3` | `next/image`, `aspect-[16/10]`, `sizes` | `Link` butun karta (`::after` overlay) |
| `ReviewCard` | `review-card` (root), `review-image` (rasm tugmasi) | `h3` (ism) | avatar (bosh harf) + ixtiyoriy rasm | rasm → lightbox |
| `ArticleCard` | — (ixtiyoriy `article-card`) | `h3` | `next/image`, `aspect-[16/9]` | `Link` |
| `ClinicCard` | — | `h3` yoki `p` | logo (`object-contain`, `h-12`) | `Link` (agar `websiteUrl` bo'lsa) |
| `TeamCard` | — | `h3` | `aspect-[4/5]` | — |

**Qoida:** karta **butunlay bosiladigan** bo'lsa — ichida boshqa interaktiv element bo'lmasligi kerak (aks holda `::after` overlay ishlatiladi va ichki havolalar `relative z-10` oladi).

### 19.8. Bosqich vazifalari (task matrix)

Har bir vazifa — mustaqil tekshiriladigan natija. `AC` = acceptance criteria.

#### Bosqich 1 — Dizayn asosi

| ID | Vazifa | Fayl(lar) | AC | Test |
|---|---|---|---|---|
| M1.1 | `:root` primitivlari (6.1) | `globals.css` | 15 ta `--kmb-raw-*` mavjud | `design-tokens.test.ts` |
| M1.2 | Semantik tokenlar (6.2) + `@theme inline` mapping | `globals.css` | `bg-action`, `text-fg`, `border-border` utility'lari build bo'ladi | `npm run build` |
| M1.3 | Spacing/radius/soya/z-index/motion (6.3) | `globals.css` | 6.3 jadvalidagi barcha nomlar | `design-tokens.test.ts` |
| M1.4 | Tipografika (6.4) + `Plus Jakarta Sans` | `globals.css`, `app/layout.tsx` | `--kmb-fs-*` mavjud; tarmoqda yangi font yuklanadi | `npm run build`, vizual |
| M1.5 | `:focus-visible` global halqa | `globals.css` | Har interaktiv elementda ko'rinadi | Qo'lda Tab |
| M1.6 | `prefers-reduced-motion` bloki | `globals.css` | Marquee/animatsiya to'xtaydi | Qo'lda (DevTools) |
| M1.7 | `[lang="ko"]` line-height + `word-break` | `globals.css` | `/ko` da matn kesilmaydi | Vizual |
| M1.8 | `Button` + `IconButton` | `ui/Button.tsx`, `ui/IconButton.tsx` | 6 variant × 3 o'lcham; `min-h-11`; fokus | `component-contract.test.tsx` |
| M1.9 | `Field`/`Input`/`Select`/`Textarea`/`Checkbox` | `ui/*` | 19.2 holat matritsasi; `aria-describedby` | `component-contract.test.tsx` |
| M1.10 | `Card`/`Container`/`Section`/`SectionHeading`/`Badge`/`Chip`/`Prose`/`Skeleton` | `ui/*` | Tokenlarga tayanadi; inline hex yo'q | `grep '#[0-9A-Fa-f]\{6\}'` diff = 0 (yangi fayllarda) |

#### Bosqich 2 — Global layout

| ID | Vazifa | Fayl(lar) | AC | Test |
|---|---|---|---|---|
| M2.1 | `Header` tokenlarga ko'chirish, 8 nav, scroll soyasi | `layout/Header.tsx` | `h-[var(--kmb-header-h)]`; `aria-current`; inline hex 0 | `tier1-i18n-shell` |
| M2.2 | `HeaderActions` (telefon + CTA) | `layout/HeaderActions.tsx` | CTA matni 4 tilda o'zgarmagan; `tel:` havola | `tier1-public-pages` |
| M2.3 | `MobileNav` drawer (fokus trap, `Esc`, scroll lock) | `layout/MobileNav.tsx` | Fokus qaytadi; `aria-expanded` | `tier3-pairwise-interactions` |
| M2.4 | `Footer` 4 ustun + ish vaqti + `h2` | `layout/Footer.tsx` | `work_hours_*` ko'rinadi; heading tartibi to'g'ri | `tier1-public-pages` |
| M2.5 | `FloatingWidget` fokus boshqaruvi | `layout/FloatingWidget.tsx` | `aria-expanded`; `Esc`; fokus qaytadi | `tier3` |
| M2.6 | `LanguageSwitcher` soft navigatsiya | `layout/LanguageSwitcher.tsx` | URL o'zgaradi, to'liq reload yo'q; cookie saqlanadi | `tier1-i18n-shell` |
| M2.7 | Skip link + `<main id="main">` | `[lang]/layout.tsx` | `Tab` birinchi bosishda skip link | Qo'lda |
| M2.8 | `partners` nav'ga qo'shish (4 til kaliti mavjud) | `Header.tsx` | Nav 8 element; `lg` da 1 qator | Vizual |

#### Bosqich 3 — Bosh sahifa

| ID | Vazifa | Fayl(lar) | AC | Test |
|---|---|---|---|---|
| M3.1 | `PageHero tone="primary"` (home) | `sections/PageHero.tsx` | 1 `h1`; eyebrow; 2 CTA | `tier1-public-pages` |
| M3.2 | `StatsBand` | `ui/StatsBand.tsx` | `settings.stats` dan; 4 ustun; hairline | Vizual |
| M3.3 | `FeatureGrid` (6 advantage) | `sections/FeatureGrid.tsx` | `lucide` ikonkalar; 3×2 | Vizual |
| M3.4 | `DirectionCard` + grid | `cards/DirectionCard.tsx` | `getLocalizedField`; `h3`; `sizes` | `tier1-public-pages` |
| M3.5 | `TreatmentFinder` `h2` + primitivlar | `public/TreatmentFinder.tsx` | **birinchi `select` = direction** | `tier1-public-pages` |
| M3.6 | `ProcessTimeline` (5 qadam) | `sections/ProcessTimeline.tsx` | 19.6; `reduced-motion` statik | Vizual |
| M3.7 | `TariffCard` (`testid` saqlanadi) | `cards/TariffCard.tsx` | `tariff-card`; `h3`; modal trigger | `tier1`, `tier3` |
| M3.8 | `ClinicsMarquee` a11y | `public/ClinicsMarquee.tsx` | 2-track `aria-hidden`; pauza | `tier1` |
| M3.9 | `FeaturedReview` + `ReviewCard` | `cards/*` | `review-card`; yulduzlar `aria-label` | `tier1` |
| M3.10 | `ArticleCard` ×3 | `cards/ArticleCard.tsx` | `formatLocalizedDate` | Vizual |
| M3.11 | `CtaBand` + compact `LeadForm` | `sections/CtaBand.tsx` | `sourcePage="home-tariffs"` saqlanadi | `tier1-leads-seo` |
| M3.12 | `FaqSection` (5 savol) | `sections/FaqSection.tsx` | `Accordion`; `h2`; kontent manbai hujjatlashtirilgan | `tier1` |

#### Bosqich 4 — Ichki shablonlar

| ID | Vazifa | Fayl(lar) | AC | Test |
|---|---|---|---|---|
| M4.1 | `PageHero tone="light"` 8 sahifada | 8 `page.tsx` | Har sahifada 1 `h1`; breadcrumb | `tier1-public-pages` |
| M4.2 | `Breadcrumbs` + JSON-LD | `ui/Breadcrumbs.tsx` | `BreadcrumbList` to'g'ri | `tier1-leads-seo` |
| M4.3 | `FilterBar` (reviews, library, directions) | `ui/FilterBar.tsx` | `?category=` saqlanadi; `aria-pressed` | `tier2` |
| M4.4 | `EmptyState` / `ErrorState` | `ui/*` | `error.tsx`, `not-found.tsx` | `tier2` |
| M4.5 | Direction detail: sticky aside + mobil CTA bar | `directions/[slug]/page.tsx` | `lg` sticky; `<lg` bar; `LeadForm` prefilled | `tier1-leads-seo` |
| M4.6 | `ContactPage`: emoji → ikonka, `tel:`, `iframe title` | `contact/page.tsx` | a11y A14; xarita `title` | Vizual + qo'lda |
| M4.7 | `AboutPage`: `StatsBand`, `TeamCard`, sertifikatlar | `about/page.tsx` | `certificate-thumb` saqlanadi | `tier1` |
| M4.8 | JSON-LD tuzatishlar (FAQ shartli, `ItemList`) | detail sahifalar | Bo'sh `FAQPage` yo'q | `tier1-leads-seo` |

#### Bosqich 5 — Formalar va interaksiyalar

| ID | Vazifa | Fayl(lar) | AC | Test |
|---|---|---|---|---|
| M5.1 | `Dialog` primitivi | `ui/Dialog.tsx` | 19.3 to'liq | Qo'lda klaviatura |
| M5.2 | `LeadModal` → `Dialog` | `forms/LeadModal.tsx` | `role="dialog"`; fokus trap; scroll lock | `tier3` |
| M5.3 | `LeadForm` → `Field` + `aria-live` | `forms/LeadForm.tsx` | Mantiq/oqim o'zgarmagan; `aria-describedby` | `tier1-leads-seo` |
| M5.4 | `TurnstileWidget` xato holati | `forms/TurnstileWidget.tsx` | Script xatosida xabar | Qo'lda (bloklangan tarmoq) |
| M5.5 | `ImageLightbox` → `Dialog`, `←/→/Esc` | `public/ImageLightbox.tsx` | Fokus qaytadi; `review-image` saqlanadi | `tier1` |
| M5.6 | `B2BPartnerForm` → primitivlar | `public/B2BPartnerForm.tsx` | `name=` atributlari saqlanadi | `tier1-leads-seo` |
| M5.7 | Animatsiya tokenlari qo'llanilishi | `globals.css` + komponentlar | 11.2 jadvali; `reduced-motion` | Qo'lda |
| M5.8 | `Toast` (muvaffaqiyat/xato) | `ui/Toast.tsx` | `role="status"`/`alert` | Qo'lda |

#### Bosqich 6 — QA

| ID | Vazifa | AC | Test |
|---|---|---|---|
| M6.1 | 4 til × 11 marshrut matritsa | 44/44 sahifa `200` | Playwright parametrlangan |
| M6.2 | Responsive 5 kenglik | 360/768/1024/1440/1920 da gorizontal scroll yo'q | Playwright viewport |
| M6.3 | a11y checklist A1–A14 | Har band uchun "o'tdi/qoldirildi" | Qo'lda + Lighthouse |
| M6.4 | SEO: `h1`, JSON-LD, meta | 0 xato | Rich Results test (tashqi) **[?]** |
| M6.5 | Perf: Lighthouse | Mobil ≥85, Desktop ≥90 | Lighthouse CI yoki qo'lda |
| M6.6 | Regressiya: `data-testid`/`name=` diff | 0 yo'qotilgan | `grep` + `component-contract.test.tsx` |
| M6.7 | Kontrast jadvali | Barcha juftliklar ≥4.5:1 | Qo'lda hisoblash + DevTools |

### 19.9. Definition of Done (har bosqich uchun)

| # | Shart |
|---|---|
| DoD1 | `npm --prefix src run typecheck` — 0 xato |
| DoD2 | `npm --prefix src run lint` — 0 xato/ogohlantirish |
| DoD3 | `npm --prefix src run test` — barcha unit testlar yashil |
| DoD4 | `npm --prefix src run test:e2e -- <tegishli spec>` — yashil |
| DoD5 | Yangi fayllarda inline hex **yo'q** (`#[0-9A-Fa-f]{6}` faqat `globals.css` da) |
| DoD6 | `data-testid`, `name=`, `id=` shartnomalari diff'da **o'zgarmagan** |
| DoD7 | 4 til (`uz`, `ru`, `en`, `ko`) da sahifa ochiladi, matn kesilmaydi |
| DoD8 | Klaviatura bilan asosiy oqim tugatiladi (fokus ko'rinadi, `Esc` ishlaydi) |
| DoD9 | `prefers-reduced-motion: reduce` da animatsiya yo'q |
| DoD10 | Commit xabari: `feat(design): phase N — <qisqa tavsif>` |

---

*Hujjat oxiri. Bu reja implementatsiya qilinmagan — u implementatsiya uchun spetsifikatsiya.*
