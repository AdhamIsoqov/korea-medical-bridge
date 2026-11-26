# Modul 06: Biz Haqimizda + Hamkorlar (`/[lang]/about`, `/[lang]/partners`)

> **AI Agent uchun:** 2 ta sahifa: (A) Biz haqimizda va (B) Hamkorlar/B2B. B2B sahifasi ixtiyoriy emas — 2-variantda tasdiqlangan.

---

## A. Biz Haqimizda (`/[lang]/about`)

**URL:** `/uz/about`, `/ru/about`, `/en/about`, `/ko/about`  
**Maqsad:** Kompaniya ishonchliligini ko'rsatish — rasmiy maqom, missiya, jamoa, litsenziya.

### Sahifa Strukturasi

#### A.1. Hero Bloki
- **H1:** *"K-Travel Agency | Korea Medical Bridge (KMB) haqida"*
- **Qo'shimcha matn:** *"Koreyada sog'liqni tiklash yo'lida ishonchli hamkoringiz"*
- **Fon:** Gradient yoki kompaniya/ofis rasmi

#### A.2. Missiya va Tarixi
- **Sarlavha (H2):** *"Bizning missiyamiz"*
- **Matn (300–500 so'z):** Admin paneldan 4 tilda kiritiladi. Quyidagilar qamrab olinadi:
  - Kompaniya qachon va nima maqsadda tashkil etilgani
  - Asosiy faoliyat yo'nalishi — xorijiy bemorlarni Koreya shifoxonalariga yo'naltirish
  - Nima bilan boshqa vositachilardan farq qilishi (rasmiy litsenziya, to'g'ridan-to'g'ri hamkorlik)
  - Kelajak rejalari
- **Dizayn:** 2 ustun (desktop) — chapda matn, o'ngda rasm/video

#### A.3. Rasmiy Litsenziya va Sertifikatlar
- **Sarlavha (H2):** *"Rasmiy litsenziya va akkreditatsiya"*
- **Mazmun:**
  - Koreya Sog'liqni saqlash va farovonlik vazirligi bayoni (to'liq) + KMB klinika emas, rasmiy **tibbiy turizm agentligi** ekani haqida izoh
  - Ro'yxatga olish guvohnoma raqami: `[admin paneldan]`
  - Guvohnoma amal qilish muddati: `[admin paneldan]`
  - Kompaniya biznes raqami: `[admin paneldan]`
- **Sertifikat galereyasi:**
  - 1–4 ta rasm (litsenziya, guvohnoma skan nusxalari)
  - Layout: Grid yoki gorizontal scroll
  - Bosilganda: Lightbox — kattalashtirish va zoom imkoniyati
  - Admin paneldan rasm yuklash va tartiblash

#### A.4. Raqamlar va Yutuqlar
- **Layout:** 4 ta ko'rsatkich (gorizontal)
- **Namuna:**
  - `[Raqam]` hamkor shifoxonalar
  - `[Raqam]` muvaffaqiyatli bemor
  - `[Raqam]` yillik tajriba
  - `[Raqam]` davlatdan bemorlar
- **Admin paneldan:** Har bir raqam va uning izohi (4 tilda) o'zgartiriladi

#### A.5. Jamoa / Tibbiy Koordinatorlar
- **Sarlavha (H2):** *"Bizning jamoamiz"*
- **Layout:** Kartochkalar gridi (desktop: 3–4 ustun, mobil: 2 ustun)
- **Har bir kartochka:**
  - Rasm (1:1 nisbat, rounded, 160×160px)
  - Ism va familiya
  - Lavozim (masalan: *"Tibbiy koordinator"*, *"Tarjimon (O'zbek-Koreys)"*)
  - Qisqa tavsif (1–2 qator)
- **Admin panelda:** Jamoa a'zosi qo'shish/tahrirlash (ism, lavozim, rasm, tavsif — 4 tilda)
- **Izoh:** Agar hozircha jamoa ma'lumotlari tayyor bo'lmasa, bu blok yashiriladi (admin paneldan on/off)

#### A.6. CTA
- **Sarlavha:** *"Biz bilan bog'laning"*
- **Tugma:** `"Bepul maslahat olish"` → ariza modal

---

## B. Hamkorlar / B2B (`/[lang]/partners`)

**URL:** `/uz/partners`, `/ru/partners`, `/en/partners`, `/ko/partners`  
**Maqsad:** Xorijiy klinikalar va agentliklarga hamkorlik taklifi, hamkor shifoxonalarni ko'rsatish.

### Sahifa Strukturasi

#### B.1. Sahifa Sarlavhasi
- **H1:** *"Hamkorlik dasturi"*
- **Qo'shimcha matn:** *"Xorijiy klinikalar, sayohat agentliklari va tibbiy vositachilar uchun hamkorlik imkoniyatlari"*

#### B.2. Hamkorlik Afzalliklari
- **Layout:** 3–4 ta ikonli kartochka
- **Namuna:**
  - 🤝 Rasmiy va shaffof hamkorlik
  - 💼 Komissiya dasturi (B2B)
  - 🏥 To'g'ridan-to'g'ri Koreya klinikadariga aloqa
  - 📊 Bemor yo'naltirish hisoboti

#### B.3. Hamkor Koreya Shifoxonalari
- **Sarlavha (H2):** *"Hamkor shifoxonalarimiz"*
- **Layout:** Kartochkalar gridi (desktop: 3 ustun, mobil: 1 ustun)

**Har bir kartochka:**

| Element | Tavsif |
|---------|--------|
| **Logo** | Shifoxona logotipi (max-height: 80px) |
| **Nomi** | Shifoxona to'liq nomi (masalan: *"Samsung Medical Center"*) |
| **Shahri** | Masalan: *"Seul"* |
| **Yo'nalishlari** | Badge lar: `Onkologiya`, `Ortopediya` ... |
| **Qisqa tavsif** | 1–3 qator |
| **Tashqi havola** (ixtiyoriy) | Shifoxona rasmiy saytiga havola |

#### B.4. Hamkorlik Ariza Formasi
- **Sarlavha (H2):** *"Hamkorlik uchun ariza"*
- **Maydonlar:**

| # | Maydon | Turi | Majburiy |
|---|--------|------|----------|
| 1 | Kompaniya/Klinika nomi | text | ✅ |
| 2 | Kontakt shaxs ismi | text | ✅ |
| 3 | Email | email | ✅ |
| 4 | Telefon | tel | ✅ |
| 5 | Davlat | select (davlatlar ro'yxati) | ✅ |
| 6 | Faoliyat turi | select (`Klinika`, `Sayohat agentligi`, `Tibbiy vositachi`, `Boshqa`) | ✅ |
| 7 | Xabar | textarea | ❌ |

- **Tugma:** `"Hamkorlik arizasi yuborish"`
- **Ariza Telegram ga boradi** (09_TELEGRAM modulidagi formatda, faqat `type: B2B` belgisi bilan)

---

## Admin Panel uchun Maydonlar

### Biz Haqimizda sahifasi
| Maydon | Turi | Tavsif |
|--------|------|--------|
| `mission_text_uz`, `_ru`, `_en`, `_ko` | rich text | Missiya matni |
| `certificates` | file upload (multiple) | Sertifikat rasmlari |
| `registration_number` | text | Ro'yxatga olish guvohnoma raqami |
| `business_number` | text | Kompaniya biznes raqami |
| `stats` | JSON array | Raqamlar: `[{label_uz, label_ru, ..., value}]` |
| `team_visible` | boolean | Jamoa bloki ko'rsatilsinmi |

### Jamoa a'zolari (alohida CRUD)
| Maydon | Turi |
|--------|------|
| `name_uz`, `_ru`, `_en`, `_ko` | text |
| `position_uz`, `_ru`, `_en`, `_ko` | text |
| `photo` | file upload |
| `bio_uz`, `_ru`, `_en`, `_ko` | textarea |
| `sort_order` | integer |
| `is_active` | boolean |

### Hamkor shifoxonalar (alohida CRUD)
| Maydon | Turi |
|--------|------|
| `name` | text |
| `city_uz`, `_ru`, `_en`, `_ko` | text |
| `logo` | file upload |
| `description_uz`, `_ru`, `_en`, `_ko` | textarea |
| `website_url` | text (ixtiyoriy) |
| `direction_slugs` | multi-select (6 ta yo'nalishdan) |
| `sort_order` | integer |
| `is_active` | boolean |
