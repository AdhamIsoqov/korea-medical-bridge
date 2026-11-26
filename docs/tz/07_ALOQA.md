# Modul 07: Aloqa Sahifasi (`/[lang]/contact`)

> **AI Agent uchun:** Bu sahifada Koreya ofisi ma'lumotlari va ariza formasi bor. O'zbekistonda ofis YO'Q — bu aniq qayd qilinishi kerak.

**URL:** `/uz/contact`, `/ru/contact`, `/en/contact`, `/ko/contact`  
**Maqsad:** Bemor to'g'ridan-to'g'ri aloqaga chiqishi, ariza qoldirishi, ofis manzilini ko'rishi.

---

## Sahifa Strukturasi

**Layout:** 2 ustun (desktop), 1 ustun (mobil)

### Chap Ustun: Ariza Shakli

#### Sarlavha
- **H1:** *"Biz bilan bog'laning"*
- **Qo'shimcha matn:** *"Ma'lumotlaringizni qoldiring, mutaxassisimiz 24 soat ichida siz bilan bog'lanadi"*

#### Form Maydonlari

| # | Maydon | Turi | Majburiy | Validatsiya | Placeholder |
|---|--------|------|----------|-------------|-------------|
| 1 | Ismingiz | `text` | ✅ | Min 2, max 100 belgi | *"To'liq ismingiz"* |
| 2 | Telefon raqam | `tel` | ✅ | Mamlakat kodi + raqam; `+998XXXXXXXXX`, `+7XXXXXXXXXX`, `+82XXXXXXXXXX` formatida input mask | *"+998 XX XXX XX XX"* |
| 3 | Qulay messenjer | `select` | ❌ | — | Tanlovlar: `Telegram`, `WhatsApp`, `KakaoTalk`, `Qo'ng'iroq` |
| 4 | Xizmat turi / Yo'nalish | `select` | ❌ | — | 6 ta yo'nalish + `"Bilmayman / Boshqa"` + `"Hamkorlik (B2B)"` |
| 5 | Xabar / Bemor holati | `textarea` | ❌ | Max 1000 belgi | *"Kasalligingiz, holatingiz yoki savolingiz haqida qisqacha yozing"* |
| 6 | Maxfiylik roziligi | `checkbox` | ✅ | Belgilanishi shart | *"Men shaxsiy ma'lumotlarimni qayta ishlashga roziman"* + `Maxfiylik siyosati` havolasi |

#### Tugma
- `"Ariza yuborish"` — zumrad-yashil (`#059669`), full-width
- Hover: quyuqlashgan yashil (`#047857`)

#### Muvaffaqiyat Holati
- Form o'rniga: *"✅ Arizangiz qabul qilindi! Mutaxassisimiz tez orada siz bilan bog'lanadi."*
- Qo'shimcha: `"Telegram orqali yozish"` tugmasi

#### Spam Himoya
- Cloudflare Turnstile (invisible mode) yoki Honeypot maydon
- Rate limit: Bir IP dan 5 daqiqada max 3 ariza

### O'ng Ustun: Ofis Ma'lumotlari

#### Muhim Ogohlantirish
- **Dizayn:** Sariq fon (`#FEF9C3`), qora matn, `⚠️` ikonka
- **Matn:** *"Diqqat: Hozirda faqat Koreya ofisimiz mavjud. O'zbekistonda ofisimiz yo'q. Barcha maslahatlar onlayn (Telegram, WhatsApp, KakaoTalk) yoki telefon orqali amalga oshiriladi."*

#### Ofis Ma'lumotlari Kartochkasi

| Element | Qiymat |
|---------|--------|
| **Sarlavha** | 🇰🇷 Koreya Ofisi |
| **Manzil** | Koreya Respublikasi, Kyonggi-do viloyati, Yeoju shahri, Yeoheung-ro ko'chasi, 89-uy, 1-qavat |
| **Manzil (koreys)** | 경기도 여주시 여흥로 89, 1층 |
| **Ofis telefon** | 📞 `+82-31-884-5101` (bosiladigan `tel:` link) |
| **Mobil / Telegram** | 📱 `+82-10-6780-5101` (bosiladigan `tel:` link) |
| **Ish vaqti** | *(2 vaqt zonasida ko'rsatiladi)* |
| | 🇰🇷 Koreya vaqti: Dushanba–Juma, 09:00–18:00 (KST, UTC+9) |
| | 🇺🇿 O'zbekiston vaqti: Dushanba–Juma, 04:00–13:00 (UZT, UTC+5) |
| | *"Telegram va WhatsApp orqali 24/7 yozishingiz mumkin"* |

#### Tezkor Aloqa Tugmalari
- **Layout:** 3 ta katta tugma (vertikal, full-width)
- **Tugmalar:**
  1. **Telegram:** Telegram ikonka + `"Telegram orqali yozish"` → `https://t.me/koreamedicalbridge`
  2. **WhatsApp:** WhatsApp ikonka + `"WhatsApp orqali yozish"` → `https://wa.me/821067805101`
  3. **KakaoTalk:** KakaoTalk ikonka + `"KakaoTalk orqali yozish"` → `[mijozdan olinadigan havola]`
- **Dizayn:** Har bir tugma o'z brend rangi (Telegram: `#0088cc`, WhatsApp: `#25D366`, KakaoTalk: `#FFE812`)

#### Interaktiv Xarita
- **Xarita:** Google Maps embed (`iframe`, responsive)
- **Manzil pin:** Yeoju shahri, Yeoheung-ro 89
- **Balandlik:** Desktop 300px, mobil 200px
- **Qo'shimcha:** `"Google Maps da ochish →"` tashqi havola (yangi oynada)
- **Kakao Map:** Koreys tili uchun Kakao Map havolasi ham qo'shiladi

---

## Admin Panel uchun Sozlamalar

Aloqa sahifasidagi barcha ma'lumotlar admin panelning `Sayt sozlamalari` bo'limidan o'zgartiriladi:

| Maydon | Turi | Tavsif |
|--------|------|--------|
| `office_phone` | text | Ofis telefoni |
| `mobile_phone` | text | Mobil/Telegram raqam |
| `address_uz`, `_ru`, `_en`, `_ko` | text | Ofis manzili (4 tilda) |
| `work_hours_uz`, `_ru`, `_en`, `_ko` | text | Ish vaqti (4 tilda) |
| `telegram_url` | text | Telegram havola |
| `whatsapp_url` | text | WhatsApp havola |
| `kakao_url` | text | KakaoTalk havola |
| `google_maps_embed` | text | Google Maps iframe kodi |
| `google_maps_link` | text | Google Maps tashqi havola |
| `kakao_maps_link` | text | Kakao Map havola |

---

## Maxfiylik Siyosati Sahifasi (`/[lang]/privacy`)

**Alohida sahifa** (footerdan havola beriladi).  
**Mazmun:** Quyidagi bandlarni qamrab oluvchi oddiy maxfiylik siyosati:

1. Qanday ma'lumotlar yig'iladi (ism, telefon, kasallik holati)
2. Ma'lumotlar nima maqsadda ishlatiladi (faqat bog'lanish va xizmat ko'rsatish)
3. Ma'lumotlar uchinchi tomonga berilmaydi (faqat hamkor klinikaga — bemor roziligi bilan)
4. Cookie fayllar siyosati
5. Bemor huquqlari (ma'lumotni o'chirish so'rovi)
6. Bog'lanish ma'lumotlari
7. Koreya PIPA va umumiy GDPR tamoyillariga mos

> **Agent uchun:** Maxfiylik siyosati statik sahifa — admin paneldan tahrirlash shart emas (lekin rich text maydon sifatida qo'yish mumkin). Boshlang'ich matn ijrochi tomonidan 4 tilda tayyorlanadi.
