# Modul 03: Tariflar va Paketlar (`/[lang]/tariffs`)

> **AI Agent uchun:** Bu sahifada onlayn to'lov YO'Q. Maqsad — bemorga xizmat turlarini tushuntirish va ariza yig'ish. Aniq dollar summa ko'rsatilMAYDI.

**URL:** `/uz/tariffs`, `/ru/tariffs`, `/en/tariffs`, `/ko/tariffs`  
**Maqsad:** Xizmat paketlarini tushuntirish, bemorni to'g'ri paketga yo'naltirish, ariza olish.

---

## Sahifa Strukturasi

### 1. Sahifa Sarlavhasi
- **H1:** *"Xizmat paketlarimiz"*
- **Qo'shimcha matn:** *"Har bir bemor uchun individual yondashuv — aniq narx diagnostika va klinika tanloviga qarab hisoblanadi. Quyidagi paketlardan o'zingizga mosini tanlang va bepul maslahat oling."*

### 2. Tarif Kartochkalari

**Layout:** Desktop — 3–4 ta karta yonma-yon, mobil — vertikal (bir ustun)  
**Har bir karta dizayni:**
- Border-radius: 16px
- Fon: oq `#FFFFFF`
- Soya: `box-shadow: 0 4px 6px rgba(0,0,0,0.07)`
- Agar `mashhur` belgisi yoqilgan bo'lsa: ko'k (`#1D4ED8`) border + yuqori-o'ngda `"⭐ Mashhur"` badge
- Padding: 32px

**Karta ichidagi elementlar:**

| # | Element | Tavsif |
|---|---------|--------|
| 1 | **Paket nomi** (H2) | Masalan: *"Diagnostika paketi"* |
| 2 | **Qisqa tavsif** | 1–2 qator: *"Koreyaning eng zamonaviy diagnostika markazlarida to'liq sog'liq tekshiruvi"* |
| 3 | **Narx izohi** | ⚠️ Aniq summa YO'Q. Faqat: *"Narx individual hisoblanadi"* yoki *"Bepul maslahat orqali aniqlang"* |
| 4 | **Kiruvchi xizmatlar** (✔ ro'yxat) | 5–8 ta element: ✔ Aeroportdan kutib olish, ✔ Tarjimonlik, ... |
| 5 | **Kirmaydigan xizmatlar** (✖ ro'yxat, ixtiyoriy) | 2–3 ta element (agar bor bo'lsa): ✖ Aviabilet narxi, ✖ Mehmonxona ... |
| 6 | **Taxminiy muddat** (ixtiyoriy) | Masalan: *"3–5 kun"* |
| 7 | **CTA tugma** | `"Narx hisoblatish"` — zumrad-yashil, bosilganda ariza modal ochiladi (tarif nomi avtomatik) |

### 3. Boshlang'ich Tarif Paketlari (Namuna — admin paneldan o'zgartiriladi)

#### Paket 1: Diagnostika / Check-up
- ✔ Hamkor diagnostika markazi bilan kelishuv
- ✔ To'liq tibbiy ko'rik (50+ tahlil)
- ✔ O'zbek/Rus tarjimon
- ✔ Shifokor xulosasi va tavsiyalar
- ✔ Aeroportdan kutib olish va qaytarish
- ✖ Aviabilet
- ✖ Mehmonxona
- Muddat: 2–3 kun

#### Paket 2: Davolanish + Tarjimon + Transfer
- ✔ Hamkor shifoxona bilan kelishuv va band qilish
- ✔ Davolanish jarayonida to'liq tarjimonlik
- ✔ Aeroportdan kutib olish va transfer
- ✔ Davolanish davomida ko'maklashish
- ✔ Shifokor bilan aloqa va natijalar tarjimasi
- ✖ Aviabilet va mehmonxona
- Muddat: Davolanish turiga qarab

#### Paket 3: Oilaviy / Tibbiy turizm
- ✔ Bemor uchun to'liq tibbiy xizmat
- ✔ Hamroh (oila a'zosi) uchun mehmonxona va transfer
- ✔ Tarjimonlik
- ✔ Shahar sayohati (Seul / boshqa shahar)
- ✔ Aeroportdan kutib olish va qaytarish
- ✖ Aviabilet
- Muddat: 5–10 kun

#### Paket 4: VIP Konsyerj (ixtiyoriy — mijoz so'rasa qo'shiladi)
- ✔ Shaxsiy menejer 24/7
- ✔ VIP transport va mehmonxona
- ✔ Eng yaxshi shifoxonada ustuvor qabul
- ✔ To'liq tarjimonlik va hamrohlik
- ✔ Shahar sayohati va shopping xizmati
- ✔ Aviabilet va viza maslahat
- Muddat: Individual

### 4. Pastki izoh
- Matn: *"Yuqoridagi paketlar umumiy ko'rinishdir. Har bir bemor uchun aniq xizmatlar va narx individual holda, shifokorning xulosasi va tanlangan klinikaga qarab hisoblanadi. Bepul maslahat olish uchun ariza qoldiring."*

### 5. Sahifa osti CTA
- **Sarlavha:** *"Qaysi paket sizga mos?"*
- **Matn:** *"Bilmasangiz ham, mutaxassisimiz sizga yordam beradi. Bepul maslahat oling."*
- **Tugma:** `"Bepul maslahat"` → ariza modal

---

## Admin Panel uchun Tarif Maydonlari

| Maydon | Turi | Tavsif |
|--------|------|--------|
| `name_uz`, `name_ru`, `name_en`, `name_ko` | text | Paket nomi (4 tilda) |
| `description_uz`, ..._ru, ..._en, ..._ko | textarea | Qisqa tavsif (4 tilda) |
| `included_uz`, ..._ru, ..._en, ..._ko | textarea (har bir qator = 1 element) | Kiruvchi xizmatlar ro'yxati |
| `excluded_uz`, ..._ru, ..._en, ..._ko | textarea | Kirmaydigan xizmatlar (ixtiyoriy) |
| `duration_uz`, ..._ru, ..._en, ..._ko | text | Taxminiy muddat (ixtiyoriy) |
| `price_note_uz`, ..._ru, ..._en, ..._ko | text | Narx izohi (standart: "Individual hisoblanadi") |
| `is_popular` | boolean | "Mashhur" badge ko'rsatilsinmi |
| `is_active` | boolean | Saytda ko'rsatilsinmi |
| `sort_order` | integer | Tartib raqami |
