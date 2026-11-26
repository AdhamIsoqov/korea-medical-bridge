# Modul 02: Tibbiy Yo'nalishlar

> **AI Agent uchun:** 2 ta sahifa turi bor: (A) Ro'yxat sahifasi va (B) Har bir yo'nalishning ichki sahifasi. Ikkalasini ham implement qil.

---

## A. Ro'yxat Sahifasi (`/[lang]/directions`)

**Maqsad:** Barcha 6 ta tibbiy yo'nalishni kartochkalar ko'rinishida ko'rsatish.

### Tuzilishi

1. **Sahifa sarlavhasi (H1):** *"Tibbiy yo'nalishlarimiz"*
2. **Qo'shimcha matn:** *"Koreyaning nufuzli shifoxonalarida diagnostika va davolanish bo'yicha xizmatlarimiz"*

3. **Kartochkalar gridi:**
   - Desktop: 3 ustun × 2 qator
   - Planshet: 2 ustun × 3 qator
   - Mobil: 1 ustun

4. **Har bir kartochka:**
   - Rasm (16:9, border-radius: 12px top)
   - Yo'nalish nomi (H2, `1.5rem`)
   - Qisqa tavsif (2–3 qator, max 150 belgi)
   - `"Batafsil ma'lumot →"` tugmasi → `/[lang]/directions/[slug]`

5. **Sahifa osti:** Tezkor ariza bloki (Blok 9 dan kichik versiya — faqat Ism, Telefon, Yo'nalish select, Tugma)

---

## B. Ichki Sahifa (`/[lang]/directions/[slug]`)

**URL namunalari:**
- `/uz/directions/check-up`
- `/ru/directions/oncology`
- `/en/directions/orthopedics`
- `/ko/directions/plastic-surgery`

### Sahifa Strukturasi (yuqoridan pastga)

#### B.1. Hero Banner
- **Fon:** Yo'nalishga mos rasm (admin paneldan yuklanadi) + gradient overlay
- **Sarlavha (H1):** Yo'nalish nomi (masalan: *"Zamonaviy tibbiy ko'rik va diagnostika (Check-up)"*)
- **Breadcrumb:** `Bosh sahifa → Tibbiy yo'nalishlar → [Yo'nalish nomi]`

#### B.2. Asosiy Tavsif Bloki
- **Matn:** 300–800 so'z (admin paneldan 4 tilda kiritiladi)
- **Formatlash:** Rich text — sarlavhalar (H2, H3), ro'yxatlar, qalin matn, rasmlar qo'yish mumkin
- **Mazmun (namuna):**
  - Bu yo'nalish nimani qamrab oladi
  - Qaysi kasalliklar/holatlar davolanadi
  - Koreyada bu sohadagi afzalliklar
  - Davolanish/diagnostika jarayoni qisqacha

#### B.3. Hamkor Shifoxonalar (shu yo'nalish bo'yicha)
- **Sarlavha (H2):** *"Bu yo'nalish bo'yicha hamkor shifoxonalarimiz"*
- **Layout:** Kartochkalar (gorizontal scroll mobilda)
- **Har bir kartochka:**
  - Shifoxona logotipi
  - Nomi (masalan: *"Samsung Medical Center"*)
  - Shahri (masalan: *"Seul"*)
  - Qisqa tavsif (1–2 qator)
- **Data manbai:** Admin panelda klinikalar ro'yxatida yo'nalish belgilangan klinikalar filtrlangan holda ko'rsatiladi

#### B.4. Kerakli Hujjatlar Ro'yxati
- **Sarlavha (H2):** *"Davolanish/diagnostika uchun kerakli hujjatlar"*
- **Layout:** Raqamlangan ro'yxat (ordered list)
- **Namuna (Check-up uchun):**
  1. Pasport nusxasi (skaner yoki sifatli rasm)
  2. Mavjud tibbiy xulosalar va tahlil natijalari
  3. MRT/KT/rentgen rasmlari (agar bor bo'lsa)
  4. Dori-darmonlar ro'yxati (agar qabul qilayotgan bo'lsa)
  5. Sug'urta hujjati (agar bor bo'lsa)
- **Izoh:** *"Hujjatlar Telegram yoki WhatsApp orqali yuboriladi. Barcha ma'lumotlar maxfiy saqlanadi."*
- **Data manbai:** Admin paneldan yo'nalish tahrirlashda 4 tilda kiritiladi (textarea)

#### B.5. Ko'p So'raladigan Savollar (FAQ)
- **Sarlavha (H2):** *"Ko'p so'raladigan savollar"*
- **Layout:** Akkordeon (accordion) — savol bosilganda javob ochiladi
- **Har bir element:**
  - Savol (H3, bosilishi mumkin, `cursor: pointer`)
  - Javob (matn, dastlab yashirin, smooth-toggle)
  - Plus/minus ikonka (o'ng tomonda)
- **Soni:** Yo'nalishga qarab 3–8 ta (admin paneldan boshqariladi)
- **Data manbai:** Admin panelda yo'nalish ichida FAQ qo'shish/tahrirlash

#### B.6. Shu Yo'nalish Bo'yicha Ariza Formasi
- **Sarlavha (H2):** *"Shu yo'nalish bo'yicha maslahat olish"*
- **Form:** Bosh sahifadagi Blok 9 bilan bir xil maydonlar
- **Farqi:** `Tibbiy yo'nalish` maydoni **avtomatik tanlangan** (joriy sahifadagi yo'nalish nomi bilan)
- **Yashirin maydon:** `source_page` = `directions/[slug]`

#### B.7. O'xshash Yo'nalishlar
- **Sarlavha:** *"Boshqa yo'nalishlarimiz"*
- **Layout:** 2–3 ta kartochka (joriy yo'nalishdan boshqa random tanlanganlar)
- **Har bir kartochka:** Rasm, nom, qisqa tavsif, havola

---

## 6 ta Yo'nalish uchun Boshlang'ich Kontent Yo'riqnomasi

> Admin panelda mijoz tomonidan to'ldiriladi. Quyidagi matn — placeholder/namuna sifatida kiritiladi.

### 1. Check-up va Diagnostika (`check-up`)
- **Qisqa tavsif:** Koreyaning zamonaviy diagnostika markazlarida to'liq sog'liqni tekshirish — 1 kunda 50+ dan ortiq tahlil va tekshiruv.
- **FAQ namuna:** "Check-up necha kun davom etadi?", "Qaysi tekshiruvlar kiradi?", "Narxi qancha?"

### 2. Onkologiya (`oncology`)
- **Qisqa tavsif:** Saraton kasalliklari diagnostikasi va davolashda Koreya dunyoda eng ilg'or mamlakatlardandir. Robotlashtirilgan jarrohlik va immunoterapiya.
- **FAQ namuna:** "Saraton diagnostikasi qancha vaqt oladi?", "Qaysi turdagi saratonlar davolanadi?"

### 3. Ortopediya (`orthopedics`)
- **Qisqa tavsif:** Umurtqa, bo'g'imlar, tizza va son suyagi jarrohligi — minimal invaziv usullar va tez tiklanish.
- **FAQ namuna:** "Jarrohlikdan keyin qancha muddat Koreyada qolish kerak?", "Reabilitatsiya dasturi bormi?"

### 4. Plastik jarrohlik (`plastic-surgery`)
- **Qisqa tavsif:** Koreya plastik jarrohlik sohasida dunyo lideri. Burun, ko'z, yuz, ko'krak va tana plastikasi.
- **FAQ namuna:** "Jarrohlikdan keyin natija qachon ko'rinadi?", "Qaysi klinikalar bilan ishlaysizlar?"

### 5. Umumiy davolanish (`general-treatment`)
- **Qisqa tavsif:** Koreya universitet shifoxonalari va umumiy klinikalarda yurak, jigar, buyrak va boshqa organlar kasalliklarini davolash.
- **FAQ namuna:** "Qaysi kasalliklar bo'yicha murojaat qilsa bo'ladi?", "Davolanish muddati qancha?"

### 6. Sayohat va hamrohlik (`travel-escort`)
- **Qisqa tavsif:** Aviabilet, mehmonxona, aeroportdan kutib olish, shaxsiy tarjimon, shahar sayohati va bemorga to'liq hamrohlik xizmatlari.
- **FAQ namuna:** "Mehmonxona tanlovida yordam berasizlarmi?", "Hamroh kimni olib borsa bo'ladi?"

---

## SEO Talablari (har bir ichki sahifa uchun)

| Meta | Namuna (Check-up uchun) |
|------|------------------------|
| `title` | Koreya da Check-up — Tibbiy ko'rik va diagnostika \| KMB |
| `description` | Koreyaning zamonaviy diagnostika markazlarida to'liq sog'liqni tekshirish. 50+ tahlil. Bepul maslahat — K-Travel Agency KMB. |
| `hreflang` | `/uz/directions/check-up`, `/ru/directions/check-up`, `/en/directions/check-up`, `/ko/directions/check-up` |
| `og:image` | Yo'nalish muqova rasmi |
| `og:type` | `article` |

> **Agent uchun:** Admin panelda har bir yo'nalish uchun 4 tilda `meta_title` va `meta_description` maydonlari bo'lishi kerak. Agar bo'sh bo'lsa, avtomatik yo'nalish nomi va qisqa tavsifidan generatsiya qil.
