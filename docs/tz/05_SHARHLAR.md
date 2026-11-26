# Modul 05: Mijozlar Fikri / Sharhlar (`/[lang]/reviews`)

> **AI Agent uchun:** Sharhlarni FAQAT admin panel orqali qo'shiladi. Saytda bemorlar sharh yozish formasi YO'Q (spam va moderatsiya yukini oldini olish uchun). Bu 2-variant qamroviga mos qaror.

**URL:** `/uz/reviews`, `/ru/reviews`, `/en/reviews`, `/ko/reviews`  
**Maqsad:** Bemorlarning haqiqiy fikrlari va natijalarini ko'rsatish orqali yangi bemorlar ishonchini oshirish.

---

## Sahifa Strukturasi

### 1. Sahifa Sarlavhasi
- **H1:** *"Bemorlarimiz fikrlari"*
- **Qo'shimcha matn:** *"Bizning xizmatlarimizdan foydalangan bemorlarning haqiqiy fikrlari va natijalari"*

### 2. Umumiy Statistika Bloki
- **Layout:** Gorizontal, 3–4 ta ko'rsatkich
- **Elementlar:**
  - ⭐ O'rtacha reyting: `4.9 / 5` (barcha sharhlar o'rtachasi, avtomatik hisoblanadi)
  - 📝 Jami sharhlar soni: `24 ta` (avtomatik hisoblanadi)
  - 🌍 Davlatlar: `4 ta davlatdan` (noyob davlatlar soni)
  - 🏥 Yo'nalishlar: `5 ta yo'nalish bo'yicha`

### 3. Filtr Paneli

| Element | Turi | Qiymatlari |
|---------|------|-----------|
| **Yo'nalish filtri** | Tab yoki Select | `Barchasi`, `Check-up`, `Onkologiya`, `Ortopediya`, `Plastik jarrohlik`, `Umumiy davolanish`, `Sayohat va hamrohlik` |
| **Davlat filtri** (ixtiyoriy) | Select | `Barchasi`, `O'zbekiston`, `Rossiya`, `Qozog'iston`, ... (mavjud sharhlar davlatlaridan avtomatik) |
| **Saralash** | Select | `Yangilar avval`, `Reyting: yuqoridan`, `Reyting: pastdan` |

### 4. Sharhlar Ro'yxati

**Layout:** 1 ustun (to'liq kenglikda kartochkalar), mobilda ham 1 ustun  
**Paginatsiya:** 10 ta sharh per sahifa yoki `"Ko'proq ko'rsatish"` tugmasi

**Har bir sharh kartochkasi:**

```
┌─────────────────────────────────────────────────────┐
│ ┌───┐                                               │
│ │ 👤│  Bemor Ismi / "Anonim bemor"     🇺🇿 O'zbekiston │
│ └───┘  ⭐⭐⭐⭐⭐  ·  Onkologiya  ·  Noyabr 2026       │
│                                                     │
│ "Sharh matni to'liq ko'rsatiladi. Agar uzun bo'lsa, │
│ birinchi 200 belgi ko'rsatiladi va 'To'liq o'qish'  │
│ tugmasi paydo bo'ladi..."                            │
│                                                     │
│ [Natija rasmi 1] [Natija rasmi 2]  (agar bor bo'lsa)│
│                                                     │
│ 🎥 Video-otziv ▶️                     (agar bor bo'lsa)│
└─────────────────────────────────────────────────────┘
```

**Kartochka elementlari batafsil:**

| Element | Tavsif |
|---------|--------|
| **Avatar** | Agar rasm yuklangan — rasm; aks holda — ism bosh harfi (rounded, 48×48px) |
| **Ism** | Bemor ismi YOKI *"Anonim bemor"* (admin panelda `is_anonymous` belgisi bor) |
| **Davlat** | Bayroq emoji + davlat nomi |
| **Reyting** | 1–5 yulduz (vizual, sariq ⭐) |
| **Yo'nalish** | Badge ko'rinishda (masalan: `Onkologiya`) |
| **Sana** | Sharh sanasi: `Noyabr 2026` formati |
| **Sharh matni** | To'liq matn; 200 belgidan uzun bo'lsa truncate + `"To'liq o'qish"` expand |
| **Natija rasmlari** (ixtiyoriy) | 1–4 ta rasm, thumbnail grid, bosilganda lightbox (kattalashtirish) |
| **Video-otziv** (ixtiyoriy) | YouTube embed yoki video player |

### 5. Tibbiy Maxfiylik Izohi
- Sahifa pastida yoki tepasida kichik matn:
- *"Barcha sharhlar bemorlarning yozma roziligi bilan joylashtirilgan. Anonim sharhlar bemor xohishiga ko'ra ismsiz chop etilgan. Tibbiy ma'lumotlar maxfiy saqlanadi."*

### 6. CTA Bloki
- **Sarlavha:** *"Siz ham davolanishni rejalashtiryapsizmi?"*
- **Tugma:** `"Bepul maslahat olish"` → ariza modal

---

## Admin Panel uchun Sharh Maydonlari

| Maydon | Turi | Tavsif |
|--------|------|--------|
| `patient_name` | text | Bemor ismi |
| `is_anonymous` | boolean | Anonim ko'rsatilsinmi (true = "Anonim bemor") |
| `country` | select | Davlat (dropdown: O'zbekiston, Rossiya, Qozog'iston, Turkmaniston, Tojikiston, Qirg'iziston, Boshqa) |
| `rating` | number (1–5) | Yulduz reytingi |
| `direction_slug` | select | Tibbiy yo'nalish (6 ta + "Boshqa") |
| `review_text_uz`, `_ru`, `_en`, `_ko` | textarea | Sharh matni (4 tilda; agar faqat 1 tilda bo'lsa, boshqa tillarda shu ko'rsatiladi) |
| `result_images` | file upload (multiple, max 4) | Natija rasmlari (JPG/PNG/WebP, max 2MB har biri) |
| `video_url` | text (ixtiyoriy) | YouTube video-otziv URL |
| `review_date` | date | Sharh sanasi |
| `is_published` | boolean | Saytda ko'rsatilsinmi |
| `sort_order` | integer (ixtiyoriy) | Tartib raqami (default: sana bo'yicha) |

> **Agent uchun:** Sharh qo'shish faqat admin panelda. Saytda foydalanuvchi uchun sharh yozish formasi YO'Q. Kelajakda qo'shilishi mumkin (3-variant qamrovi).
