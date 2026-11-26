# Implementation Plan: K-Travel Agency | Korea Medical Bridge (KMB)

> **AI Agent uchun:** Ushbu reja `src/docs/tz/` papkasidagi `00`–`11` modullar asosida tuzilgan. Har bir bosqichda tegishli TZ modulini o'qib, aynan o'sha spetsifikatsiya bo'yicha ishla.

**Maqsad:** `med-infinite.com` va `rino-plastika.uz` uslubida 4 tilli (`uz`, `ru`, `en`, `ko`), CMS admin panelli va Telegram integratsiyali ko'p sahifali tibbiy turizm platformasini 15–20 kun ichida qurish.  
**Arxitektura:** Next.js (App Router, TypeScript) + Tailwind CSS + PostgreSQL (Prisma ORM) + `next-intl`.  
**Muddat:** 15–20 kalendar kuni | **Byudjet:** $650–$900

---

## Global Cheklovlar (Har bir bosqichda majburiy)
- ❌ Onlayn to'lov, Shaxsiy kabinet, WebRTC video-chat, Mini-CRM pipeline, Excel eksport, Google Calendar, ommaviy sharh formasi **QURILMAYDI**.
- ✅ Barcha 6 ta tibbiy yo'nalish (`check-up`, `oncology`, `orthopedics`, `plastic-surgery`, `general-treatment`, `travel-escort`) hamma joyda bir xil ishlatiladi.
- ✅ Barcha formalar `POST /api/leads` orqali bazaga yoziladi va 5 soniya ichida Telegram guruhga yuboriladi.
- ✅ Bo'sh tarjimalar `uz` tiliga fallback qiladi.

---

## 1-Bosqich: Poydevor, DB va 4 Til Tizimi (1–4-kunlar)
**Tegishli modullar:** `00_LOYIHA_PASPORTI.md`, `10_TILLAR_VA_SEO.md`, `11_TEXNIK_TALABLAR.md`
1. Next.js + TypeScript + Tailwind CSS loyihasini ishga tushirish.
2. `system_architecture.md` asosida Prisma schema (`Direction`, `Tariff`, `Article`, `Review`, `Clinic`, `TeamMember`, `Lead`, `SiteSetting`, `AdminUser`) va seed skriptini yozish.
3. `next-intl` yordamida `/uz`, `/ru`, `/en`, `/ko` URL routing va `messages/{uz,ru,en,ko}.json` lug'atlarini sozlash.
4. Umumiy UI komponentlar: `Header` (logo, 7 ta link, til tanlagich, CTA), `Footer` (3 ustun + Medical Disclaimer), `FloatingWidget` (Telegram, WhatsApp, KakaoTalk), `LeadModal`.
5. **Tekshiruv:** `/uz` va `/ru` ochiladi, til tanlagich ishlaydi, modal ochilib-yopiladi.

## 2-Bosqich: Ommaviy Sahifalar (5–11-kunlar)
**Tegishli modullar:** `01_BOSH_SAHIFA.md` – `07_ALOQA.md`
1. **Bosh sahifa (`01`):** 9 ta blok (Hero, Afzalliklar, 6 yo'nalish, 5 qadam, 3 tarif, Klinikalar karuseli, Sharhlar, Kutubxona, Tezkor ariza).
2. **Tibbiy yo'nalishlar (`02`):** Ro'yxat sahifasi + `[slug]` ichki sahifasi (tavsif, klinikalar, hujjatlar, FAQ akkordeon, oldindan tanlangan ariza formasi).
3. **Tariflar (`03`):** 3–4 ta paket kartochkasi (narx raqamisiz, ✔/✖ ro'yxat, modalga paket nomini uzatish).
4. **Tibbiy kutubxona (`04`):** Kategoriya filtri, qidiruv, paginatsiya + `[slug]` sahifasi (`youtube-nocookie.com` embed, o'xshash maqolalar).
5. **Sharhlar (`05`):** Statistika bloki, yo'nalish/davlat/reyting filtrlari, anonimlik, natija rasmlari lightbox, video-otziv.
6. **Biz haqimizda & Hamkorlar (`06`):** Missiya, litsenziya/sertifikatlar galereyasi, raqamlar, jamoa, B2B hamkorlik formasi.
7. **Aloqa & Maxfiylik (`07`):** Koreya ofisi ogohlantirishi, KST/UZT ish vaqti, Google/Kakao Maps, ariza formasi + `/privacy` sahifasi.
8. **Tekshiruv:** Barcha 8 ta sahifa 4 tilda DB dan ma'lumot olib to'g'ri render bo'ladi.

## 3-Bosqich: Admin Panel, Telegram va SEO (12–16-kunlar)
**Tegishli modullar:** `08_ADMIN_PANEL.md`, `09_TELEGRAM_INTEGRATSIYA.md`, `10_TILLAR_VA_SEO.md`
1. **Admin Auth:** `/admin/login` (`bcrypt`, HTTP-only cookie, brute-force rate limit).
2. **Admin CRUD:** Yo'nalishlar (TipTap + FAQ), Tariflar, Kutubxona (YouTube preview), Sharhlar, Klinikalar, Jamoa, Sayt sozlamalari.
3. **Arizalar (`Leads`):** Faqat ko'rish (read-only), qidiruv/filtr, ko'rildi belgisi.
4. **Rasm yuklash API:** `sharp` bilan WebP konvertatsiya (max 1920px, max 2MB).
5. **Telegram integratsiyasi:** `POST /api/leads` + Turnstile/Honeypot + rate-limit + KST/UZT vaqtli Telegram xabar + retry logikasi.
6. **SEO:** Dinamik `title`, `description`, `hreflang`, `OpenGraph`, `sitemap.xml`, `robots.txt`, JSON-LD (`MedicalOrganization`, `Article`, `FAQPage`).
7. **Tekshiruv:** Admin paneldan qo'shilgan kontent saytda chiqadi; ariza yuborilganda Telegramga < 5 soniyada xabar boradi.

## 4-Bosqich: Test, Kontent Kiritish va Topshirish (17–20-kunlar)
**Tegishli modullar:** `00_LOYIHA_PASPORTI.md`, `11_TEXNIK_TALABLAR.md`, `deployment_guide.md`
1. Responsive test (`375px`, `768px`, `1280px`, `1440px`).
2. Lighthouse / PageSpeed tekshiruvi (Mobil >= 85, Desktop >= 90).
3. Boshlang'ich namuna kontentlarni kiritish (6 yo'nalish, 3–4 tarif, 3–5 maqola, 4–6 sharh).
4. Domen, hosting, SSL sozlash va production deploy.
5. Mijozga `walkthrough.md` va 10–15 daqiqalik video-qo'llanma bilan topshirish.
