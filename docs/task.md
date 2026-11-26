# Vazifalar Ro‘yxati (Task Checklist): KMB Tibbiy Turizm Sayti

> **AI Agent uchun:** Har bir vazifani bajarganingdan so'ng `[ ]` ni `[x]` ga o'zgartir.

## 1-Bosqich: Poydevor va Umumiy Komponentlar
- [ ] Next.js (App Router, TypeScript, Tailwind CSS) loyihasini yaratish
- [ ] Prisma ORM va PostgreSQL bazasini ulash, barcha jadvallarni migratsiya qilish (`system_architecture.md`)
- [ ] Seed skripti: 6 ta yo'nalish, 3 ta namuna tarif, admin user, default sayt sozlamalari
- [ ] `next-intl` bilan 4 til routing (`/uz`, `/ru`, `/en`, `/ko`) va `messages/*.json` yaratish
- [ ] `getLocalizedField` fallback helper yozish
- [ ] `Header`, `Footer` (Medical Disclaimer bilan), `FloatingWidget` va `LeadModal` komponentlarini qurish

## 2-Bosqich: Ommaviy Sahifalar
- [ ] Bosh sahifa (`/[lang]`) — 9 ta blok (`01_BOSH_SAHIFA.md`)
- [ ] Tibbiy yo'nalishlar ro'yxati (`/[lang]/directions`) va ichki sahifasi (`/[lang]/directions/[slug]`) (`02_TIBBIY_YONALISHLAR.md`)
- [ ] Tariflar va paketlar (`/[lang]/tariffs`) (`03_TARIFLAR.md`)
- [ ] Tibbiy kutubxona (`/[lang]/library`) va maqola sahifasi (`/[lang]/library/[slug]`) (`04_KUTUBXONA.md`)
- [ ] Mijozlar fikri / Sharhlar (`/[lang]/reviews`) (`05_SHARHLAR.md`)
- [ ] Biz haqimizda (`/[lang]/about`) va Hamkorlar / B2B (`/[lang]/partners`) (`06_BIZ_HAQIMIZDA.md`)
- [ ] Aloqa (`/[lang]/contact`) va Maxfiylik siyosati (`/[lang]/privacy`) (`07_ALOQA.md`)
- [ ] 404 va 500 xato sahifalari (4 tilda)

## 3-Bosqich: Admin Panel va Integratsiyalar
- [ ] `/admin/login` autentifikatsiya (`bcrypt`, HTTP-only cookie, brute-force himoya)
- [ ] `/admin` Dashboard (arizalar va kontent statistikasi)
- [ ] `/admin/leads` — arizalar ro'yxati (read-only, qidiruv, filtr, ko'rildi belgisi)
- [ ] `/admin/directions` — yo'nalishlar CRUD (4 til tab, TipTap rich text, FAQ)
- [ ] `/admin/tariffs` — tariflar CRUD (4 til tab)
- [ ] `/admin/library` — maqola va video CRUD (YouTube preview, draft/published)
- [ ] `/admin/reviews` — sharhlar CRUD (`is_anonymous`, natija rasmlari, video URL)
- [ ] `/admin/clinics` va `/admin/team` — klinikalar va jamoa CRUD
- [ ] `/admin/settings` — aloqa, manzil, litsenziya, statistika sozlamalari
- [ ] `/api/upload` — rasm yuklash va `sharp` orqali WebP optimizatsiya
- [ ] `/api/leads` — `zod` validatsiya, Turnstile/Honeypot, rate-limit, DB saqlash, Telegram xabar (`09_TELEGRAM_INTEGRATSIYA.md`)

## 4-Bosqich: SEO, Test va Deploy
- [ ] Dinamik `metadata` (`title`, `description`, `hreflang`, `OpenGraph`) barcha sahifalarda
- [ ] `sitemap.xml`, `robots.txt` va JSON-LD (`MedicalOrganization`, `Article`, `FAQPage`)
- [ ] Responsive test (`375px`, `768px`, `1280px`, `1440px`)
- [ ] Lighthouse test (Mobil >= 85, Desktop >= 90)
- [ ] Boshlang'ich kontentni kiritish va mijoz materiallarini joylash
- [ ] Production deploy, SSL va Telegram bot tekshiruvi
