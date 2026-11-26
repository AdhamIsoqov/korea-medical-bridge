# Modul 11: Texnik Stek, Samaradorlik va Xavfsizlik Talablari

> **AI Agent uchun:** Ushbu texnik talablar byudjet ($650–$900), muddat (15–20 kun) va mijozning hosting byudjetiga (~$30–$100/yil) moslab tanlangan. Ortiqcha murakkab mikroservislar yoki qimmat bulutli xizmatlar qo'shma.

---

## 1. Tasdiqlangan Texnologik Stek (Vercel + Supabase + Cloudflare)

| Qatlam | Texnologiya | Sababi |
|--------|-------------|--------|
| **Frontend + Backend** | **Next.js (App Router, TypeScript)** | SSR/SSG orqali kuchli SEO, 4 til routing (`next-intl`), API routes bitta loyihada |
| **UI / Styling** | **Tailwind CSS + shadcn/ui** | Tez ishlab chiqish, Mobile-first, sifatli accessible komponentlar |
| **Ma'lumotlar bazasi** | **Supabase (PostgreSQL) + Prisma ORM** | Tip xavfsizligi, tez migratsiya, bepul/arzon boshlang'ich tier |
| **Admin Rich Text** | **TipTap** | Yengil, React/Next.js bilan mukammal ishlaydi |
| **Fayl saqlash** | **Supabase Storage** + WebP optimizatsiya (`sharp`) | Rasmlar va sertifikatlarni xavfsiz CDN orqali tezkor uzatish |
| **Spam himoya & DNS** | **Cloudflare (DNS, SSL, CDN, Turnstile)** + Honeypot | Bepul SSL, DDoS himoya va foydalanuvchini qiynamaydigan bot-himoya |
| **Hosting** | **Vercel** (yoki VPS — mijoz xohishiga ko'ra) | Next.js uchun eng tez va avtomatik CI/CD deploy |

---

## 2. Moslashuvchanlik (Responsive Design)

Sayt **Mobile-first** tamoyilida quriladi va quyidagi ekran o'lchamlarida sinovdan o'tkaziladi:

| Qurilma | Kenglik | Asosiy talab |
|---------|---------|--------------|
| **Mobil** | `375px` – `639px` | Gorizontal scroll (overflow-x) YO'Q, tugmalar barmoq bilan bosishga qulay (min `44×44px`), matn `>= 16px` |
| **Planshet** | `768px` – `1023px` | 2 ustunli gridlar, qulay navigatsiya |
| **Desktop** | `1280px` – `1440px+` | Maksimal konteyner kengligi `1280px`, markazlashtirilgan |

---

## 3. Tezlik va Samaradorlik (Performance)

- **Google PageSpeed / Lighthouse:** Mobil `>= 85`, Desktop `>= 90`
- **Rasmlar:**
  - Yuklashda `sharp` orqali avtomatik **WebP** formatga o'tkaziladi va max kenglik `1920px` bilan cheklanadi.
  - `next/image` orqali lazy loading (`loading="lazy"`) va to'g'ri `sizes` atributi qo'llaniladi.
- **Shriftlar:** `next/font/google` (`Inter`) va `Pretendard` (subset) orqali FOUT/CLS oldi olinadi.
- **Kesh:** Statik sahifalar va rasmlar uchun HTTP cache headerlar (`Cache-Control`).

---

## 4. Xavfsizlik Talablari

1. **Majburiy HTTPS (SSL):** Let's Encrypt / Cloudflare SSL orqali barcha HTTP so'rovlar HTTPS ga yo'naltiriladi.
2. **Autentifikatsiya va Adminka:**
   - Parollar `bcrypt` (cost >= 10) bilan xeshlanadi.
   - HTTP-only, `Secure`, `SameSite=Lax` cookie session/JWT.
   - Login sahifasida brute-force himoya (5 xato → 15 daqiqa blok).
3. **Ma'lumotlar himoyasi:**
   - Prisma ORM orqali SQL-in'eksiyadan himoya.
   - Rich text kontentni chiqarishda XSS tozalash (`DOMPurify` / `sanitize-html`).
   - `.env` fayli gitga kiritilmaydi.
4. **Formalar himoyasi:**
   - Server-side validatsiya (`zod`).
   - Rate-limit: `/api/leads` ga 1 IP dan 5 daqiqada max 3 ta so'rov.
   - Cloudflare Turnstile token tekshiruvi.
5. **Koreya PIPA / GDPR mosligi:**
   - Ariza formasida majburiy maxfiylik roziligi checkboxi.
   - Maxfiylik siyosati sahifasi (`/[lang]/privacy`).
   - YouTube videolar `youtube-nocookie.com` orqali o'rnatiladi.

---

## 5. Xato Sahifalari va Standart Elementlar

- **404 Sahifa (`not-found.tsx`):** 4 tilda chiroyli xabar + `"Bosh sahifaga qaytish"` tugmasi.
- **500 Sahifa (`error.tsx`):** Foydalanuvchiga tushunarli xabar + qayta urinish tugmasi.
- **Favicon:** KMB logotipidan `favicon.ico`, `apple-touch-icon.png` (180×180).
- **Loading holatlari:** Forma yuborilayotganda tugmada spinner va `disabled` holati (ikki marta bosilishini oldini olish).
