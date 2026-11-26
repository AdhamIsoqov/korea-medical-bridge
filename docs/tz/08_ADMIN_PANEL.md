# Modul 08: Admin Panel (CMS)

> **AI Agent uchun:** Bu 2-variant admin paneli — FAQAT kontent boshqaruvi (CMS). Mini-CRM funksiyalari (ariza statusi pipeline, Excel eksport) KIRMAYDI. Arizalar faqat ko'rish uchun.

**URL:** `/admin` (faqat 1 tilda — interfeys O'zbekcha yoki Ruscha, mijoz bilan kelishiladi)  
**Maqsad:** Mijoz (sayt egasi) dasturchiga murojaat qilmasdan yangi maqola, tarif, sharh, yo'nalish qo'shib, saytni mustaqil boshqara olishi.

---

## 1. Autentifikatsiya

### Login Sahifasi (`/admin/login`)
- **Maydonlar:** Email/Username + Parol
- **Himoya:**
  - Parollar `bcrypt` bilan xeshlanadi (min cost: 10)
  - 5 marta noto'g'ri kirishda 15 daqiqa bloklash (rate limit)
  - Session-based auth (HTTP-only cookie) YOKI JWT (bearer token)
  - CSRF token barcha POST/PUT/DELETE so'rovlarda
- **Foydalanuvchilar:** Boshlang'ichda 1 ta admin akkaunt (email va parol ijrochi tomonidan beriladi)
- **Parol tiklash:** Email orqali (agar SMTP sozlangan bo'lsa) yoki ijrochiga murojaat

### Admin Dashboard (`/admin`)
- **Layout:** Chapda sidebar navigatsiya, o'ngda kontent maydoni
- **Dashboard ko'rsatkichlari:**
  - Jami arizalar soni (bugun / bu oy)
  - Yangi (ko'rilmagan) arizalar soni
  - Jami maqolalar / sharhlar / tariflar soni

---

## 2. Sidebar Navigatsiya

```
📊 Dashboard
📋 Arizalar (Leads)
🏥 Tibbiy yo'nalishlar
💰 Tarif paketlari
📚 Tibbiy kutubxona (Blog)
⭐ Sharhlar (Otzivlar)
🏨 Hamkor shifoxonalar
👥 Jamoa a'zolari
⚙️ Sayt sozlamalari
🔒 Chiqish
```

---

## 3. Arizalar Bo'limi (`/admin/leads`)

### Ro'yxat ko'rinishi (Jadval)

| Ustun | Tavsif |
|-------|--------|
| # | Tartib raqami (avtomatik) |
| Sana | Ariza kelgan sana va vaqt (Koreya vaqti) |
| Ism | Bemor ismi |
| Telefon | Bosiladigan link (tel:) |
| Messenjer | Telegram / WhatsApp / KakaoTalk / Qo'ng'iroq |
| Yo'nalish | Tanlangan yo'nalish |
| Manba sahifa | Qaysi sahifadan yuborilgan (masalan: "Bosh sahifa", "Tariflar — VIP") |
| Til | Ariza qaysi tilda yuborilgan (UZ/RU/EN/KO) |
| Xabar | Qisqa ko'rinish (truncate 50 belgi) + bosilganda to'liq ko'rsatish |

### Funksiyalar
- ✅ **Ko'rish:** Har bir arizani bosilganda to'liq ma'lumoti ochiladi (modal yoki alohida sahifa)
- ✅ **Qidiruv:** Ism yoki telefon bo'yicha qidirish
- ✅ **Filtr:** Sana oralig'i, yo'nalish, til bo'yicha
- ✅ **Ko'rildi belgisi:** Admin arizani ochganda avtomatik "ko'rildi" bo'ladi (yangi arizalar qalin shrift bilan ajratiladi)
- ❌ **Tahrirlash/O'chirish:** Admin arizani o'zgartira OLMAYDI (faqat ko'rish)
- ❌ **Statuslar pipeline (Yangi → Bog'lanildi → Yakunlandi):** 3-variant qamrovi, 2-variantda YO'Q
- ❌ **Excel/CSV eksport:** 3-variant qamrovi, 2-variantda YO'Q

> **Agent uchun:** Arizalar READ-ONLY. CRUD emas. Faqat ro'yxat va ko'rish.

---

## 4. Tibbiy Yo'nalishlar Bo'limi (`/admin/directions`)

### CRUD: Qo'shish, Ko'rish, Tahrirlash, O'chirish

**Ro'yxat ko'rinishi:**
| Ustun | Tavsif |
|-------|--------|
| Tartib | Drag-and-drop bilan o'zgartirish |
| Nomi (UZ) | Yo'nalish nomi (asosiy tildan) |
| Slug | URL slug |
| Holat | Faol / Nofaol |
| Harakatlar | ✏️ Tahrirlash · 🗑️ O'chirish |

**Tahrirlash formasi:**

| Tab / Bo'lim | Maydonlar |
|-------------|-----------|
| **Asosiy** | `slug` (auto yoki qo'lda), `sort_order`, `is_active` |
| **UZ tili** | `name_uz`, `short_description_uz`, `body_uz` (rich text), `documents_list_uz` (textarea), `meta_title_uz`, `meta_description_uz` |
| **RU tili** | (xuddi shunday) |
| **EN tili** | (xuddi shunday) |
| **KO tili** | (xuddi shunday) |
| **Rasm** | `cover_image` (fayl yuklash) |
| **FAQ** | Dinamik ro'yxat: `[{question_uz, answer_uz, question_ru, answer_ru, ...}]` — qo'shish/o'chirish tugmalari |

**Rich Text Muharriri:**
- Minimal WYSIWYG: H2, H3, Bold, Italic, UL/OL, Image upload, YouTube embed, Blockquote, Table
- Tavsiya etiladi: **TipTap** (ProseMirror asosida) yoki **Quill.js**
- Rasmlar yuklanganda: avtomatik WebP formatga konvertatsiya, max 1920px kenglik

---

## 5. Tarif Paketlari Bo'limi (`/admin/tariffs`)

### CRUD
**Tahrirlash formasi:** Modul 03 dagi maydonlar jadvaliga mos (§ "Admin Panel uchun Tarif Maydonlari")

**Ro'yxat ustunlari:** Tartib · Nomi (UZ) · Mashhur · Faol · Harakatlar

---

## 6. Tibbiy Kutubxona (Blog) Bo'limi (`/admin/library`)

### CRUD
**Tahrirlash formasi:** Modul 04 dagi maydonlar jadvaliga mos (§ "Admin Panel uchun Kutubxona Maydonlari")

**Ro'yxat ustunlari:** Muqova rasm (kichik) · Sarlavha (UZ) · Kategoriya · Holat (Draft/Published) · Sana · Harakatlar

**Maxsus funksiyalar:**
- `is_published` toggle — draftni chop etish/yashirish
- YouTube URL kiritilganda avtomatik preview ko'rsatish
- Muqova rasm crop qilish imkoniyati (16:9)

---

## 7. Sharhlar Bo'limi (`/admin/reviews`)

### CRUD
**Tahrirlash formasi:** Modul 05 dagi maydonlar jadvaliga mos (§ "Admin Panel uchun Sharh Maydonlari")

**Ro'yxat ustunlari:** Bemor ismi · Davlat · Reyting · Yo'nalish · Holat (Published/Hidden) · Harakatlar

**Maxsus funksiyalar:**
- `is_published` toggle — sharhni saytda ko'rsatish/yashirish
- `is_anonymous` toggle — ism ko'rsatilsinmi yoki "Anonim bemor"
- Natija rasmlari preview

---

## 8. Hamkor Shifoxonalar Bo'limi (`/admin/clinics`)

### CRUD
**Tahrirlash formasi:** Modul 06 dagi maydonlar jadvaliga mos (§ "Hamkor shifoxonalar")

**Ro'yxat ustunlari:** Logo (kichik) · Nomi · Shahri · Yo'nalishlari (badgelar) · Faol · Harakatlar

---

## 9. Jamoa A'zolari Bo'limi (`/admin/team`)

### CRUD
**Tahrirlash formasi:** Modul 06 dagi maydonlar jadvaliga mos (§ "Jamoa a'zolari")

**Ro'yxat ustunlari:** Rasm (kichik) · Ism (UZ) · Lavozim (UZ) · Faol · Harakatlar

---

## 10. Sayt Sozlamalari (`/admin/settings`)

**Bir sahifada barcha umumiy sozlamalar:**

| Guruh | Maydonlar |
|-------|-----------|
| **Aloqa ma'lumotlari** | Ofis telefon, mobil telefon, Telegram URL, WhatsApp URL, KakaoTalk URL |
| **Manzil** | Manzil (4 tilda), Google Maps embed kodi, Google Maps link, Kakao Maps link |
| **Ish vaqti** | Ish vaqti matni (4 tilda) |
| **Rasmiy ma'lumotlar** | Ro'yxatga olish guvohnoma raqami, biznes raqami |
| **Litsenziya** | Litsenziya rasmi yuklash (admin paneldan) |
| **Logo** | Sayt logotipi yuklash (SVG/PNG) |
| **Statistika raqamlari** | "Biz haqimizda" sahifasidagi raqamlar (4 tilda, har biri: raqam + izoh) |
| **Jamoa bloki** | Jamoa bloki ko'rsatilsinmi (on/off) |

**Saqlash:** `"Saqlash"` tugmasi — barcha o'zgarishlar bir vaqtda saqlanadi

---

## 11. Umumiy Admin UX Qoidalari

1. **Fayl yuklash:** Drag-and-drop + "Fayl tanlash" tugmasi. Max hajm: 2MB (rasmlar), 5MB (PDF). Avtomatik WebP konvertatsiya.
2. **4 til tab tizimi:** Tahrirlash formalarida tillar tab sifatida ko'rsatiladi (`UZ | RU | EN | KO`). Aktiv tab mazmuni ko'rsatiladi, boshqalari yashirin.
3. **Autosave:** Har 60 soniyada draft avtomatik saqlanadi (ixtiyoriy, agar vaqt yetsa).
4. **Tasdiqlash dialoglari:** O'chirish harakati uchun `"Haqiqatan o'chirmoqchimisiz?"` dialog.
5. **Toast xabarlar:** Muvaffaqiyat (`"Saqlandi ✅"`), xato (`"Xatolik yuz berdi ❌"`), ogohlantirish (`"Maydon to'ldirilmagan ⚠️"`) — sahifa yuqori-o'ngda 3 soniya ko'rsatiladi.
6. **Responsive:** Admin panel asosan desktopda ishlatiladi, lekin planshetda ham ishlashi kerak (min 768px).
