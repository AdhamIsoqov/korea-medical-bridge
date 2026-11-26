# Modul 01: Bosh Sahifa (`/[lang]`)

> **AI Agent uchun:** Bu sahifa saytning yuzasi. Har bir blok ketma-ketligi muhim — tartibni o'zgartirma. Bloklar ichidagi elementlar aniq ko'rsatilgan, ortiqcha qo'shma.

**URL:** `/uz`, `/ru`, `/en`, `/ko`  
**Maqsad:** Bemor birinchi marta saytga kirganida ishonch hosil qilishi, xizmatlarni tushunishi va ariza qoldirishi.

---

## Blok 1: Hero (Bosh ekran)

**Balandlik:** Viewport 80–90vh (desktopda), 60vh (mobilda)  
**Fon:** Gradient overlay (`rgba(29,78,216,0.7)`) ustiga Koreya shifoxonasi yoki zamonaviy tibbiy rasm (placeholder: `hero-bg.jpg`, admin paneldan almashtiriladi)

**Elementlar:**
1. **Ishonch nishoni (Badge):** Sahifaning eng yuqorisida, oq fonda ko'k chekka:
   - Ikonka: 🏛️ yoki vazirligi emblema rasmi
   - Matn: *"Koreya Sog'liqni saqlash va farovonlik vazirligi (보건복지부) tomonidan rasmiy ro'yxatdan o'tgan tashkilot"*
   - Font: `0.875rem`, bold

2. **Sarlavha (H1):**
   - UZ: *"Sog'lig'ingiz yo'lida Koreyaga sayohatingizni biz bilan rejalashtiring!"*
   - RU: *"Спланируйте лечение в Корее вместе с нами!"*
   - EN: *"Plan Your Medical Journey to Korea With Us!"*
   - KO: *"한국 의료 여행을 함께 계획하세요!"*
   - Font: H1 (`2.5rem`), oq rang

3. **Qo'shimcha matn (subtitle):**
   - UZ: *"Nufuzli Koreya shifoxonalarida diagnostika, davolanish va reabilitatsiya — tarjimonlik va to'liq hamrohlik bilan"*
   - Font: `1.125rem`, oq rang, opacity 0.9

4. **Tugmalar (gorizontal, gap: 16px):**
   - **Tugma 1 (CTA asosiy):** `"Bepul maslahat olish"` — zumrad-yashil (`#059669`), oq matn, bosilganda **Ariza Modal** ochiladi
   - **Tugma 2 (ikkinchi darajali):** `"Xizmatlar bilan tanishish"` — oq border, shaffof fon, bosilganda sahifani Blok 3 ga smooth-scroll qiladi

---

## Blok 2: Afzalliklar va Raqamlar

**Fon:** Oq (`#FFFFFF`)  
**Layout:** 4–6 ta kartochka grid (desktop: 3 ustun, mobil: 2 ustun yoki vertikal scroll)

**Kartochkalar:**

| # | Ikonka | Sarlavha | Qisqa tavsif |
|---|--------|----------|-------------|
| 1 | 🏥 | Rasmiy akkreditatsiya | Koreya Sog'liqni saqlash vazirligi tomonidan ro'yxatga olingan |
| 2 | 🤝 | Nufuzli shifoxonalar | Bir nechta yirik Koreya klinikalari bilan hamkorlik |
| 3 | 🗣️ | O'zbek/Rus tarjimon | Davolanish jarayonida to'liq tildan ko'maklashish |
| 4 | ✈️ | Aeroportdan kutib olish | Koreyaga kelgan kundan qaytguncha to'liq hamrohlik |
| 5 | 📞 | 24/7 aloqa | Telegram, WhatsApp, KakaoTalk orqali doimiy bog'lanish |
| 6 | 💰 | Shaffof narxlar | Oldindan aniq narx, yashirin to'lovlar yo'q |

**Dizayn:** Har bir kartochka — oq fon, yumshoq soya (`box-shadow: 0 1px 3px rgba(0,0,0,0.1)`), border-radius: 12px, padding: 24px. Ikonka 48×48px.

---

## Blok 3: Asosiy Tibbiy Yo'nalishlar

**Fon:** Och-moviy (`#F0F9FF`)  
**Sarlavha (H2):** *"Tibbiy yo'nalishlarimiz"*  
**Layout:** 6 ta kartochka grid (desktop: 3×2, planshet: 2×3, mobil: 1 ustun)

**Har bir kartochka:**
- **Rasm:** 16:9 nisbatda, border-radius: 12px top (placeholder rasmlar kerak)
- **Nomi:** Yo'nalish nomi (H3, `1.25rem`)
- **Qisqa tavsif:** 1-2 qator (truncate, `max 80 belgi`)
- **Tugma:** `"Batafsil →"` — havola `/[lang]/directions/[slug]` sahifasiga

**6 ta yo'nalish (00_LOYIHA_PASPORTI § 10 dan):**
1. Check-up va diagnostika
2. Onkologiya
3. Ortopediya
4. Plastik jarrohlik
5. Umumiy davolanish
6. Sayohat va hamrohlik

---

## Blok 4: "Qanday ishlaymiz?" (5 Qadamli Jarayon)

**Fon:** Oq (`#FFFFFF`)  
**Sarlavha (H2):** *"Qanday ishlaymiz?"*  
**Layout:** Gorizontal timeline (desktopda), vertikal steps (mobilda)

| Qadam | Ikonka | Nomi | Tavsif |
|-------|--------|------|--------|
| 1 | 📝 | Ariza qoldirish | Saytdan yoki Telegram orqali bepul ariza yuboring |
| 2 | 🔬 | Hujjatlarni shifokorga ko'rsatish | Tahlil natijalari va kasallik tarixi asosida narx va reja oling |
| 3 | 🛫 | Viza, aviabilet va mehmonxona | Biz barcha logistikani tashkil etamiz |
| 4 | 🏥 | Kutib olish va davolanish | Aeroportdan tarjimon bilan kutib olish va shifoxonagacha hamrohlik |
| 5 | 💙 | Qaytgandan keyingi qo'llab-quvvatlash | Davolangandan keyin ham aloqada bo'lamiz |

**Dizayn:** Har bir qadam — raqamli doira (`width: 48px, height: 48px, border-radius: 50%, bg: #1D4ED8, color: white`), ostida nomi va tavsifi. Qadamlar orasida chiziq (`border-top: 2px dashed #CBD5E1`).

---

## Blok 5: Tarif Paketlaridan Namuna

**Fon:** Och-moviy (`#F0F9FF`)  
**Sarlavha (H2):** *"Xizmat paketlarimiz"*  
**Layout:** 3 ta karta (desktop: gorizontal, mobil: vertikal carousel/swipe)

**Har bir karta:**
- **Paket nomi** (H3): masalan, *"Diagnostika paketi"*, *"Davolanish paketi"*, *"VIP Konsyerj"*
- **Narx izohi:** *"Shaxsiy diagnostika va klinika tanloviga qarab aniq hisoblab beriladi"* (aniq dollar raqam YO'Q — faqat izoh)
- **Xizmatlar ro'yxati:** 5–7 ta ✔ belgili element
- **Agar bor:** `"Mashhur"` badge (birinchi kartada)
- **Tugma:** `"Narx hisoblatish"` — bosilganda ariza modal ochiladi, tarif nomi avtomatik tanlangan

> **Agent uchun:** Aniq narx (`$300`, `$1500`) ko'rsatilMAYDI. Faqat "individual hisoblanadi" iborasi.

**Pastda:** `"Barcha tariflarni ko'rish →"` — `/[lang]/tariffs` ga havola

---

## Blok 6: Hamkor Shifoxonalar Logotiplari

**Fon:** Oq (`#FFFFFF`)  
**Sarlavha (H2):** *"Hamkor shifoxonalarimiz"*  
**Layout:** Logotiplar karuseli (auto-scroll, infinite loop)

- Har bir logo: grayscale → hover/active: rangli
- Logo o'lchami: max-height 60px, max-width 180px
- Karusel tezligi: sekin (20s per cycle)
- Mobilda: 2 ta logo ko'rinadi, swipe imkoniyati

> **Agent uchun:** Boshlang'ichda placeholder logolar qo'yiladi. Admin paneldan yangi klinika logosi qo'shilganda avtomatik karuselga tushadi.

---

## Blok 7: Mijozlar Fikrlari (So'nggi Sharhlar)

**Fon:** Och-moviy (`#F0F9FF`)  
**Sarlavha (H2):** *"Bemorlarimiz fikrlari"*  
**Layout:** 3 ta sharh kartochkasi (desktop: gorizontal, mobil: carousel)

**Har bir kartochka:**
- Bemor ismi yoki *"Anonim bemor"*
- Davlati: bayroq ikonka + nomi (🇺🇿 O'zbekiston)
- Yulduz reytingi: 1–5 ⭐ (vizual yulduzlar)
- Sharh matni: max 150 belgi, truncate + "to'liq o'qish"
- Yo'nalish: badge ko'rinishda (masalan: `Onkologiya`)

**Pastda:** `"Barcha sharhlarni o'qish →"` — `/[lang]/reviews` ga havola

> **Data manbai:** Admin paneldan qo'shilgan sharhlardan oxirgi 3–4 tasi, tasodifiy yoki yangilik tartibida.

---

## Blok 8: Tibbiy Kutubxonadan So'nggi Maqolalar

**Fon:** Oq (`#FFFFFF`)  
**Sarlavha (H2):** *"Foydali ma'lumotlar"*  
**Layout:** 3 ta maqola kartochkasi (desktop: gorizontal, mobil: vertikal)

**Har bir kartochka:**
- Muqova rasmi (16:9)
- Kategoriya badge: `Tibbiy maqola` / `Video` / `Safar eslatmasi`
- Sarlavha (H3, max 2 qator)
- Chop etilgan sana
- `"O'qish →"` tugmasi — `/[lang]/library/[slug]` ga havola

**Pastda:** `"Barcha maqolalar →"` — `/[lang]/library` ga havola

---

## Blok 9: Tezkor Ariza Shakli (Lead Form)

**Fon:** Gradient (`#1D4ED8` → `#0284C7`), oq matn  
**Sarlavha (H2):** *"Bepul maslahat olish"*  
**Qo'shimcha matn:** *"Ma'lumotlaringizni qoldiring, mutaxassisimiz 24 soat ichida siz bilan bog'lanadi"*

**Form maydonlari:**

**2-bosqichli Smart Ariza Formasi (1 / 2 → 2 / 2):**
- **1-qadam (Aloqa ma'lumotlari):**

| # | Maydon | Turi | Majburiy | Validatsiya |
|---|--------|------|----------|-------------|
| 1 | Ismingiz | `text` | ✅ | Min 2 belgi, max 100 |
| 2 | Davlatingiz | `select` | ✅ | O'zbekiston, Rossiya, Qozog'iston, Qirg'iziston, Tojikiston, Koreya, Boshqa |
| 3 | Telefon raqam | `tel` | ✅ | Mamlakat kodi bilan (`+998`, `+7`, `+82`), `input mask` |
| 4 | Qulay messenjer | `select` | ❌ | Tanlovlar: `Telegram`, `WhatsApp`, `KakaoTalk`, `Qo'ng'iroq` |

- **2-qadam (Murojaat tafsiloti):**

| # | Maydon | Turi | Majburiy | Validatsiya |
|---|--------|------|----------|-------------|
| 5 | Tibbiy yo'nalish | `select` | ❌ | 6 ta yo'nalish + "Bilmayman / Boshqa" |
| 6 | Qisqa xabar | `textarea` | ❌ | Max 500 belgi (tibbiy hujjat yuklash YO'Q) |
| 7 | Maxfiylik roziligi | `checkbox` | ✅ | Shaxsiy ma'lumotlarni qayta ishlashga rozilik |

**Tugmalar:** 1-qadamda `"Davom etish →"`, 2-qadamda `"← Orqaga"` va `"Ariza yuborish"` (zumrad-yashil)  
**Maxfiylik:** Tugma ostida kichik matn: *"Yuborilgan ma'lumotlar maxfiy saqlanadi"* + `Maxfiylik siyosati` havolasi  
**Spam himoya:** Cloudflare Turnstile (invisible mode) yoki Honeypot maydon

**Muvaffaqiyat holati (ariza yuborilgandan keyin):**
- Form o'rniga tasdiq xabari: *"✅ Arizangiz qabul qilindi! Tez orada mutaxassisimiz siz bilan bog'lanadi."*
- Qo'shimcha: `"Telegram orqali yozish →"` tugmasi (tezkor aloqa uchun)
- 5 soniyadan keyin form qayta ko'rsatiladi

---

## Treatment Finder (Yo'nalish Topuvchi Yordamchi)

Blok 3 (Tibbiy yo'nalishlar) tepasida yoki ostida ixcham interaktiv yordamchi:
- **Maqsad:** Bemor qaysi yo'nalishga murojaat qilishni bilmasa, 3 ta tezkor tanlov orqali mos sahifaga yoki ariza modaliga yo'naltirish *(tashxis qo'yuvchi vosita EMAS)*.
- **3 ta savol:**
  1. Qaysi yo'nalish sizni qiziqtiradi? (Check-up / Onkologiya / Ortopediya / Plastik jarrohlik / Umumiy / Sayohat)
  2. Qaysi davlatdan murojaat qilyapsiz?
  3. Qulay aloqa usuli (Telegram / WhatsApp / KakaoTalk)
- **Natija:** `"Mos yo'nalish sahifasini ochish"` yoki `"Oldindan to'ldirilgan ariza modalini ochish"`.

---

## Ariza Modal (CTA tugmalardan ochiladi)

Bosh sahifadagi va boshqa sahifalardagi `"Bepul maslahat"` CTA tugmasi bosilganda ochiladi.

**Dizayn:** Modal overlay (`rgba(0,0,0,0.5)`), markazda oq karta (`max-width: 480px`)  
**Yopish:** X tugma va overlay bosilganda  
**Form maydonlari:** Blok 9 dagi 2-bosqichli forma bilan bir xil  
**Qo'shimcha maydon (agar boshqa sahifadan ochilgan bo'lsa):**
- `Manba sahifa` — yashirin maydon, avtomatik to'ldiriladi (masalan: `Tariflar — VIP paket`)
- `Tarif nomi` — agar tarif sahifasidan ochilgan bo'lsa, avtomatik tanlangan
