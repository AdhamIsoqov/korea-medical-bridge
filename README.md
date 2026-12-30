# KMB — Korea Medical Bridge

Koreyada davolanish va tibbiy turizm xizmatlari sayti: **[kmb-korea.com](https://kmb-korea.com)**

Sayt 4 tilda ishlaydi (o'zbek, rus, ingliz, koreys). Tashrif buyuruvchi ariza qoldiradi, ariza admin panelga tushadi va darhol Telegram guruhiga yuboriladi. Sahifalar, yo'nalishlar, tariflar, maqolalar va sharhlar admin paneldan boshqariladi.

## Texnologiyalar

| Qism | Texnologiya |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Tillar | next-intl 4 — `uz`, `ru`, `en`, `ko` (URL har doim til bilan: `/uz/...`) |
| Ma'lumotlar bazasi | Prisma 6: lokalda SQLite, prod'da PostgreSQL |
| Dizayn | Tailwind CSS 4, lucide-react |
| Admin panel | JWT sessiya (`jose`), parollar `bcryptjs`, matn muharriri TipTap |
| Arizalar | Telegram Bot API, ixtiyoriy Cloudflare Turnstile + honeypot |
| Testlar | Vitest (unit), Playwright (e2e) |

## Lokal ishga tushirish

Talab: Node.js 20+ (prod'da Node 24), npm.

```bash
npm ci
cp .env.example .env          # Windows: copy .env.example .env
npm run db:push               # SQLite bazani yaratadi (prisma/dev.db)
npm run db:seed               # boshlang'ich ma'lumotlar va admin akkaunt
npm run dev                   # http://localhost:3000
```

Admin panel: http://localhost:3000/admin/login. Lokal login va parol `.env` dagi `ADMIN_DEFAULT_EMAIL` / `ADMIN_DEFAULT_PASSWORD`.

Lokalda Telegram `TELEGRAM_MODE="mock"` rejimida ishlaydi: xabar Telegramga yuborilmaydi, faqat xotirada saqlanadi (testlar shu bilan tekshiradi).

## Muhit o'zgaruvchilari (`.env`)

| O'zgaruvchi | Vazifasi |
| --- | --- |
| `DATABASE_URL` | Lokalda `file:./dev.db`, prod'da PostgreSQL ulanish manzili |
| `NEXT_PUBLIC_SITE_URL` | Saytning to'liq manzili (canonical, hreflang, sitemap, CSRF tekshiruvi) |
| `AUTH_SECRET` | Admin sessiya kaliti, prod'da kamida 32 belgi |
| `COOKIE_SECURE` | Prod'da (HTTPS) `true` |
| `ADMIN_DEFAULT_EMAIL`, `ADMIN_DEFAULT_PASSWORD` | Seed yaratadigan birinchi admin. Prod'da albatta o'zgartiring |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Arizalar keladigan bot va guruh (guruh ID manfiy, `-100...`) |
| `TELEGRAM_MODE` | `mock` — yubormaydi; bo'sh — haqiqiy yuborish |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Spamdan himoya; bo'sh bo'lsa faqat honeypot ishlaydi |

`.env` faylini hech qachon repozitoriyga qo'shmang.

## Buyruqlar

| Buyruq | Nima qiladi |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Prod build va ishga tushirish |
| `npm run typecheck` | TypeScript tekshiruvi |
| `npm run lint` | ESLint |
| `npm test` | Barcha unit testlar (Vitest) |
| `npm run test:e2e` | Playwright e2e testlar |
| `npm run db:push` | Prisma sxemasini bazaga qo'llash |
| `npm run db:seed` | Boshlang'ich ma'lumotlar |
| `npm run db:reset` | Bazani tozalab, qayta seed qilish (lokal uchun) |
| `npm run db:postgres` | PostgreSQL sxemasi uchun Prisma client yaratish |

## Loyiha tuzilmasi

```
app/
  [lang]/        ommaviy sahifalar (4 til)
  admin/         admin panel
  api/           API: arizalar, admin CRUD, health
  robots.ts, sitemap.ts
components/      UI: layout, sections, cards, forms, admin, seo
lib/             auth, prisma, telegram, turnstile, validatsiya, SEO, upload
i18n/            next-intl routing va sozlamalari
messages/        tarjimalar: uz.json, ru.json, en.json, ko.json
prisma/          schema.prisma (SQLite), schema.postgres.prisma (PostgreSQL), seed.ts
public/          rasmlar; public/uploads — admin yuklagan fayllar
docs/            texnik topshiriq (docs/tz), arxitektura, deploy qo'llanmasi
tests/           unit va e2e testlar
```

Ikkita Prisma sxemasi bor: `schema.prisma` lokal (SQLite), `schema.postgres.prisma` prod (PostgreSQL). Modelni o'zgartirsangiz, **ikkalasini ham** bir xil o'zgartiring.

## Production

Sayt Seuldagi Linux VPS'da ishlaydi:

- **Next.js** — `systemd` servisi (`kmb`), faqat `127.0.0.1:3000` da tinglaydi.
- **nginx** — HTTPS (Let's Encrypt), `www` va `http` dan asosiy domenga yo'naltirish.
- **PostgreSQL** — shu serverda.
- **DNS** — Cloudflare'da.
- **Yuklangan fayllar** — serverdagi alohida papkada, `public/uploads` unga ulangan.

**Yangilash:** `main` branch'ga push qiling, keyin serverda:

```bash
kmb-deploy
```

Skript ketma-ket shularni qiladi:
1. Zaxira oladi.
2. `git pull`.
3. `npm ci`.
4. Prisma `db push` (PostgreSQL sxemasi bilan).
5. Build.
6. Servisni qayta ishga tushiradi va health-check qiladi.

Muvaffaqiyatli tugasa `DEPLOY OK` chiqadi.

**Zaxira:** har kuni 03:30 da baza (`pg_dump`) va yuklangan fayllar zaxiralanadi:
- serverning o'zida 14 kun saqlanadi;
- Cloudflare R2 ga ham nusxalanadi, u yerda 90 kun saqlanadi.

**Tekshirish:** https://kmb-korea.com/api/health

Server, DNS va zaxiraning batafsil tavsifi loyiha egalaridagi alohida hujjatda. Kirish kalitlari va parollar repozitoriyda saqlanmaydi.

## Hujjatlar

- [docs/tz/](docs/tz/README.md) — texnik topshiriq (sahifalar, admin panel, Telegram, SEO)
- [docs/system_architecture.md](docs/system_architecture.md) — arxitektura
- [docs/deployment_guide.md](docs/deployment_guide.md) — deploy qo'llanmasi
