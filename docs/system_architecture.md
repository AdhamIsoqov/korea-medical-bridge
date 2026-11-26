# System Architecture: KMB Tibbiy Turizm Platformasi

> **AI Agent uchun:** Bu hujjat ma'lumotlar bazasi sxemasi, papkalar tuzilishi va API endpointlarni belgilaydi.

---

## 1. Yuqori Darajadagi Arxitektura

```
[ Brauzer (UZ/RU/EN/KO) ]  <--->  [ Next.js App Router (SSR/SSG + API) ]
                                          |                |
                                   [ PostgreSQL DB ]   [ Telegram Bot API ]
                                    (Prisma ORM)       (KMB Guruhi)
```

---

## 2. Loyiha Papkalar Tuzilishi (`src/`)

```
src/
├── app/
│   ├── [lang]/                  # Ommaviy 4 tilli sahifalar
│   │   ├── page.tsx             # Bosh sahifa
│   │   ├── directions/          # Yo'nalishlar + [slug]
│   │   ├── tariffs/             # Tariflar
│   │   ├── library/             # Kutubxona + [slug]
│   │   ├── reviews/             # Sharhlar
│   │   ├── about/               # Biz haqimizda
│   │   ├── partners/            # Hamkorlar / B2B
│   │   ├── contact/             # Aloqa
│   │   └── privacy/             # Maxfiylik siyosati
│   ├── admin/                   # CMS Admin panel (auth himoyalangan)
│   │   ├── login/
│   │   ├── leads/
│   │   ├── directions/
│   │   ├── tariffs/
│   │   ├── library/
│   │   ├── reviews/
│   │   ├── clinics/
│   │   ├── team/
│   │   └── settings/
│   ├── api/
│   │   ├── leads/route.ts       # POST ariza + Telegram
│   │   ├── upload/route.ts      # POST rasm (WebP)
│   │   └── admin/...            # Admin CRUD va Auth API lar
│   ├── sitemap.ts               # Dinamik sitemap.xml
│   └── robots.ts                # robots.txt
├── components/
│   ├── layout/                  # Header, Footer, FloatingWidget, LanguageSwitcher
│   ├── forms/                   # LeadForm, LeadModal, PartnerForm
│   ├── sections/                # Hero, ProcessSteps, ClinicCarousel, etc.
│   └── admin/                   # TipTapEditor, MultiLangTabs, ImageUpload
├── lib/
│   ├── prisma.ts                # Prisma client singleton
│   ├── auth.ts                  # Session/JWT + bcrypt helpers
│   ├── telegram.ts              # Telegram Bot API sender + retry
│   ├── i18n-helpers.ts          # getLocalizedField fallback
│   └── validators.ts            # Zod sxemalari
└── messages/                    # uz.json, ru.json, en.json, ko.json
```

---

## 3. Ma'lumotlar Bazasi Sxemasi (Prisma / PostgreSQL)

### Asosiy Jadvallar
1. **`Direction`** — `id`, `slug` (unique), `coverImage`, `sortOrder`, `isActive`, 4 tilda `name_*`, `shortDesc_*`, `body_*`, `docsList_*`, `metaTitle_*`, `metaDesc_*`, `faqs` (JSON).
2. **`Tariff`** — `id`, `sortOrder`, `isPopular`, `isActive`, 4 tilda `name_*`, `desc_*`, `included_*` (JSON array), `excluded_*` (JSON array), `duration_*`, `priceNote_*`.
3. **`Article`** — `id`, `slug` (unique), `category` (`article` | `advice` | `video` | `travel-guide`), `coverImage`, `youtubeUrl`, `authorName`, `isPublished`, `publishedAt`, 4 tilda `title_*`, `body_*`, `metaTitle_*`, `metaDesc_*`.
4. **`Review`** — `id`, `patientName`, `isAnonymous`, `country`, `rating` (1–5), `directionSlug`, `resultImages` (JSON array), `videoUrl`, `reviewDate`, `isPublished`, `sortOrder`, 4 tilda `reviewText_*`.
5. **`Clinic`** — `id`, `name`, `logo`, `websiteUrl`, `directionSlugs` (JSON array), `sortOrder`, `isActive`, 4 tilda `city_*`, `desc_*`.
6. **`TeamMember`** — `id`, `photo`, `sortOrder`, `isActive`, 4 tilda `name_*`, `position_*`, `bio_*`.
7. **`Lead`** — `id`, `name`, `country`, `phone`, `messenger`, `direction`, `message`, `sourcePage`, `language`, `type` (`patient` | `b2b`), `isRead`, `telegramSent`, `createdAt`.
8. **`SiteSetting`** — `key` (unique), `value` (JSON/Text: telefonlar, manzil 4 tilda, ish vaqti, guvohnoma raqami va amal qilish muddati, biznes raqami, litsenziya rasmlari, statistika, `teamVisible`).
9. **`AdminUser`** — `id`, `email` (unique), `passwordHash`, `name`, `createdAt`.

---

## 4. API Endpointlar Ro‘yxati

| Method | Endpoint | Auth | Vazifasi |
|--------|----------|------|----------|
| `POST` | `/api/leads` | Ommaviy (Turnstile + RateLimit) | Ariza qabul qilish va Telegramga yuborish |
| `POST` | `/api/admin/auth/login` | Ommaviy (RateLimit) | Admin kirishi |
| `POST` | `/api/admin/auth/logout` | Admin | Admin chiqishi |
| `POST` | `/api/upload` | Admin | Rasm yuklash va WebP ga aylantirish |
| `GET` | `/api/admin/leads` | Admin | Arizalar ro'yxati (filtr/qidiruv) |
| `PATCH` | `/api/admin/leads/[id]/read` | Admin | Arizani "ko'rildi" deb belgilash |
| `CRUD` | `/api/admin/{directions,tariffs,library,reviews,clinics,team}` | Admin | Kontent boshqaruvi |
| `GET/PUT` | `/api/admin/settings` | Admin | Sayt sozlamalarini o'qish/saqlash |
