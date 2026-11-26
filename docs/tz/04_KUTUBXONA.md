# Modul 04: Tibbiy Kutubxona / Blog (`/[lang]/library`)

> **AI Agent uchun:** Bu sahifa ikki qismdan iborat: (A) ro'yxat sahifasi va (B) maqola/video ichki sahifasi. Admin paneldan 4 tilda kontent qo'shiladi.

**URL:** `/uz/library`, `/ru/library`, `/en/library`, `/ko/library`  
**Maqsad:** Bemorlar uchun foydali tibbiy ma'lumotlar, shifokor tavsiyalari, videolar, Koreyaga safar haqida maslahatlar. SEO uchun katta ahamiyatga ega.

---

## A. Ro'yxat Sahifasi (`/[lang]/library`)

### 1. Sahifa Sarlavhasi
- **H1:** *"Tibbiy kutubxona"*
- **Qo'shimcha matn:** *"Sog'lig'ingiz uchun foydali maqolalar, shifokor tavsiyalari va video-resurslar"*

### 2. Filtr va Qidiruv Paneli

**Layout:** Sahifa tepasida, gorizontal (desktop) yoki vertical (mobil)

| Element | Turi | Qiymatlari |
|---------|------|-----------|
| **Kategoriya filtri** | Tab / Select | `Barchasi`, `Tibbiy maqolalar`, `Shifokor tavsiyalari`, `Video-resurslar`, `Koreyaga safar eslatmasi` |
| **Qidiruv** | text input | Placeholder: *"Maqola qidirish..."* (kalit so'z bo'yicha title va body dan qidiradi) |

**Filtr xulq-atvori:**
- Sahifa qayta yuklanmasdan filtrlaydi (client-side yoki API bilan)
- URL parametr bilan: `/uz/library?category=video`
- Natija topilmasa: *"Hech qanday natija topilmadi. Boshqa kalit so'z bilan qidirib ko'ring."*

### 3. Maqolalar Gridi

**Layout:** Desktop — 3 ustun, planshet — 2 ustun, mobil — 1 ustun  
**Paginatsiya:** 9 ta maqola per sahifa, pastda `1 2 3 ... ›` tugmalari (yoki `"Ko'proq ko'rsatish"` tugmasi)

**Har bir kartochka:**

| Element | Tavsif |
|---------|--------|
| Muqova rasmi | 16:9 nisbat, border-radius: 12px top, hover da scale(1.03) |
| Kategoriya badge | Chap-yuqorida, kichik rounded badge: `Maqola` / `Video` / `Tavsiya` / `Safar` |
| Video ikonka | Agar video bo'lsa — markazda ▶️ play ikonka overlay |
| Sarlavha (H3) | Max 2 qator, truncate |
| Qisqa tavsif | Max 2 qator (100 belgi), och-kulrang matn |
| Sana | Format: `25 noyabr, 2026` (tilga mos) |
| O'qish vaqti | *"5 daqiqa o'qish"* (so'z soniga qarab avtomatik hisoblanadi: 200 so'z/min) |

---

## B. Ichki Sahifa (`/[lang]/library/[slug]`)

**URL namunasi:** `/uz/library/koreya-check-up-haqida`

### Sahifa Strukturasi

#### B.1. Sarlavha Bloki
- **Breadcrumb:** `Bosh sahifa → Tibbiy kutubxona → [Maqola nomi]`
- **Kategoriya badge**
- **H1:** Maqola sarlavhasi
- **Meta info:** Sana · O'qish vaqti · Maqola muallifi (ixtiyoriy)
- **Muqova rasm:** To'liq kenglikda, max-height: 400px, border-radius: 12px

#### B.2. Maqola Tanasi (Rich Text)
- **Formatlash imkoniyatlari (admin panelda):**
  - Sarlavhalar (H2, H3, H4)
  - Qalin va kursiv matn
  - Ro'yxatlar (tartibli va tartivsiz)
  - Rasmlar (rasm yuklash + alt text)
  - YouTube video embed (URL ni qo'yish kifoya — avtomatik iframe)
  - Jadvallar (oddiy)
  - Sitatalar (blockquote)
  - Kod bloklari (tibbiy terminlar uchun emas, lekin texnik maqolalarda)
- **Typography:** Body text `1.125rem`, line-height: `1.75`, max-width: `720px` (o'qish qulayligi uchun)

#### B.3. YouTube Video Bloki (agar video maqola bo'lsa)
- **Layout:** `iframe` (responsive, 16:9 aspect ratio)
- **Privacy:** `youtube-nocookie.com` domain ishlatiladi (GDPR/PIPA)
- **Fallback:** Agar video yuklanmasa, thumbnail rasm + YouTube ga tashqi havola

#### B.4. O'xshash Maqolalar
- **Sarlavha (H2):** *"Foydali bo'lishi mumkin"*
- **Layout:** 3 ta kartochka (shu kategoriyadan yoki random)
- **Har bir kartochka:** Rasm, sarlavha, sana — ro'yxat sahifasidagi kabi

#### B.5. Shifokor Maslahat Olish CTA
- **Sarlavha:** *"Savollaringiz bormi?"*
- **Matn:** *"Mutaxassisimizdan bepul maslahat oling"*
- **Tugma:** `"Maslahat olish"` → ariza modal (manba: `library/[slug]`)

---

## Admin Panel uchun Kutubxona Maydonlari

| Maydon | Turi | Tavsif |
|--------|------|--------|
| `title_uz`, `_ru`, `_en`, `_ko` | text | Maqola sarlavhasi (4 tilda) |
| `slug` | text (auto-generate from title_en) | URL slug |
| `category` | select | `article`, `advice`, `video`, `travel-guide` |
| `cover_image` | file upload | Muqova rasmi (JPG/PNG/WebP, max 2MB) |
| `body_uz`, `_ru`, `_en`, `_ko` | rich text editor | Maqola tanasi (4 tilda) |
| `youtube_url` | text (ixtiyoriy) | YouTube video URL (agar video maqola bo'lsa) |
| `meta_title_uz`, ..._ko | text (ixtiyoriy) | SEO sarlavha (bo'sh = title ishlatiladi) |
| `meta_description_uz`, ..._ko | text (ixtiyoriy) | SEO tavsif (bo'sh = body dan 160 belgi) |
| `is_published` | boolean | Chop etilganmi (draft/published) |
| `published_at` | datetime | Chop etilgan sana (qo'lda belgilanadi yoki is_published=true vaqti) |
| `author_name` | text (ixtiyoriy) | Maqola muallifi |

> **Agent uchun:** Agar biror tilda matn kiritilmagan bo'lsa, o'sha tildagi sahifada **asosiy til (uz) matni ko'rsatiladi** (fallback). Hech qachon bo'sh sahifa ko'rsatilmasin.

---

## SEO Talablari

| Meta | Qiymat |
|------|--------|
| `title` | `[Maqola sarlavhasi] \| Tibbiy kutubxona — KMB` |
| `description` | Maqola boshidagi 160 belgi yoki meta_description |
| `hreflang` | Barcha 4 til varianti |
| `og:image` | Muqova rasmi |
| `og:type` | `article` |
| `article:published_time` | ISO 8601 format |
| Structured data | `Article` schema (JSON-LD) |
