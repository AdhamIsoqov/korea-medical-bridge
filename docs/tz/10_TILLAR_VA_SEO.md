# Modul 10: Ko‘p Tillilik (4 Til) va SEO Talablari

> **AI Agent uchun:** Sayt to'liq 4 tilda ishlaydi: `uz`, `ru`, `en`, `ko`. Har bir sahifa URL orqali tilga bog'langan. Dinamik kontentda biror til bo'sh bo'lsa, hech qachon bo'sh joy yoki `undefined` chiqmasin — `uz` (yoki mavjud birinchi til) ga fallback qil.

---

## 1. Tillar Ro‘yxati va URL Routing

| Kod | Til nomi (Headerda) | Asosiy auditoriya | Default |
|-----|---------------------|-------------------|---------|
| `uz` | `O‘Z` | O‘zbekiston va Markaziy Osiyo | ✅ (Asosiy / Fallback) |
| `ru` | `РУ` | Rossiya, MDH va rusiyzabon bemorlar | ❌ |
| `en` | `EN` | Xalqaro bemorlar va B2B | ❌ |
| `ko` | `한국어` | Koreya shifoxonalari va B2B hamkorlar | ❌ |

### URL Tuzilishi
- Har bir ommaviy sahifa `[lang]` prefiksi bilan ochiladi:
  - `/uz`, `/ru`, `/en`, `/ko` — Bosh sahifa
  - `/[lang]/directions` va `/[lang]/directions/[slug]`
  - `/[lang]/tariffs`
  - `/[lang]/library` va `/[lang]/library/[slug]`
  - `/[lang]/reviews`
  - `/[lang]/about`
  - `/[lang]/partners`
  - `/[lang]/contact`
  - `/[lang]/privacy`
- **`/` (root) ga kirganda:**
  1. Cookie (`NEXT_LOCALE`) tekshiriladi; agar bo'lsa, o'sha tilga `307` redirect.
  2. Aks holda `Accept-Language` header tekshiriladi (`uz`, `ru`, `en`, `ko`).
  3. Mos kelmasa, default `/uz` ga yo'naltiriladi.
- **Til almashtirish (Header `O‘Z | РУ | EN | 한국어`):**
  - Foydalanuvchi joriy sahifada qoladi, faqat URL dagi `[lang]` qismi o'zgaradi (masalan: `/uz/directions/oncology` → `/ru/directions/oncology`).
  - Tanlangan til `NEXT_LOCALE` cookiesiga 1 yilga saqlanadi.

---

## 2. Tarjima Tizimi (Static UI vs Dinamik Kontent)

### 2.1. Statik Interfeys (i18n JSON fayllari)
- Menyu nomlari, tugmalar, formalar label/placeholderlari, xato xabarlari, footer matnlari, medical disclaimer — barchasi `messages/{uz,ru,en,ko}.json` fayllarida saqlanadi (`next-intl` orqali).
- Barcha 4 ta JSON fayl kalitlari (keys) 100% bir xil bo'lishi shart.

### 2.2. Dinamik Kontent (Ma'lumotlar bazasidan)
- Yo'nalishlar, Tariflar, Maqolalar, Sharhlar, Klinikalar, Jamoa — admin panelda 4 til maydonlariga ega.
- **Fallback qoidasi:**
  ```ts
  function getLocalizedField(item, field, lang) {
    return item[`${field}_${lang}`]?.trim()
      || item[`${field}_uz`]?.trim()
      || item[`${field}_ru`]?.trim()
      || item[`${field}_en`]?.trim()
      || "";
  }
  ```
- **Sana formatlash:**
  - `uz`: `25 noyabr, 2026`
  - `ru`: `25 ноября 2026`
  - `en`: `Nov 25, 2026`
  - `ko`: `2026년 11월 25일`

---

## 3. SEO Talablari (Har bir sahifa uchun)

### 3.1. Meta Teglar va `hreflang`
Har bir ommaviy sahifaning `<head>` qismida quyidagilar bo'lishi **MAJBURIY**:
- `<html lang="[lang]">`
- `<title>` — sahifa va tilga mos unikal sarlavha (max 60 belgi)
- `<meta name="description" content="...">` — unikal tavsif (max 160 belgi)
- `<link rel="canonical" href="https://[domain]/[lang]/...">`
- `<link rel="alternate" hreflang="uz" href="...">`
- `<link rel="alternate" hreflang="ru" href="...">`
- `<link rel="alternate" hreflang="en" href="...">`
- `<link rel="alternate" hreflang="ko" href="...">`
- `<link rel="alternate" hreflang="x-default" href="https://[domain]/uz/...">`

### 3.2. OpenGraph (Telegram / WhatsApp / Facebook ulashish)
- `og:title`, `og:description`, `og:url`, `og:type` (`website` yoki maqola uchun `article`)
- `og:image` — 1200×630px (maqola/yo'nalish uchun o'z muqova rasmi, boshqa sahifalar uchun default KMB brend rasmi)
- `og:locale` (`uz_UZ`, `ru_RU`, `en_US`, `ko_KR`)

### 3.3. Texnik SEO Fayllari
- **`/sitemap.xml`** (dinamik generatsiya):
  - Barcha statik sahifalar × 4 til
  - Barcha faol yo'nalishlar (`directions/[slug]`) × 4 til
  - Barcha chop etilgan maqolalar (`library/[slug]`) × 4 til
- **`/robots.txt`**:
  ```
  User-agent: *
  Allow: /
  Disallow: /admin
  Disallow: /api/
  Sitemap: https://[domain]/sitemap.xml
  ```
- **Structured Data (JSON-LD):**
  - Bosh sahifa: `MedicalOrganization` (nomi, manzili, telefoni, logotipi)
  - Maqola ichki sahifasi: `Article` (headline, datePublished, image)
  - Yo'nalish sahifasi: `FAQPage` (savol-javoblar ro'yxati)

---

## 4. Qabul Tekshiruvi (Checklist)
- [ ] `/` ga kirilganda tilga qarab avtomatik yo'naltirish ishlaydi
- [ ] Headerdagi til tanlagich joriy sahifani saqlagan holda tilni almashtiradi
- [ ] Biror maqolaning koreyscha tarjimasi bo'sh bo'lsa, o'zbekchasi chiqadi (xato bermaydi)
- [ ] `/sitemap.xml` va `/robots.txt` xatosiz ochiladi, `/admin` indeksatsiyadan yopiq
- [ ] Telegramga sahifa linki tashlanganda chiroyli rasm, sarlavha va tavsif chiqadi
