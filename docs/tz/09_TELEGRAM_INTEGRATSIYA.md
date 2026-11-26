# Modul 09: Telegram Integratsiya

> **AI Agent uchun:** Saytdagi HAR QANDAY ariza formasi to'ldirilganda Telegram guruhga xabar borishi MAJBURIY. Bu saytning eng muhim texnik funksiyasi.

---

## 1. Umumiy Jarayon (Ariza → Telegram)

```
Foydalanuvchi formani to'ldiradi
        ↓
Brauzer: Client-side validatsiya
        ↓
Brauzer: Spam himoya (Turnstile/Honeypot) tekshiruvi
        ↓
Server: API endpoint → Ma'lumotlar bazasiga saqlash (LEADS jadvali)
        ↓
Server: Telegram Bot API orqali guruhga xabar yuborish
        ↓ (parallel)
Brauzer: Foydalanuvchiga tasdiq xabari ko'rsatish
```

**Vaqt talabi:** Ariza yuborilgandan Telegram xabar kelguncha — **max 5 soniya**.

---

## 2. Telegram Bot Sozlash

### Kerakli ma'lumotlar (mijozdan olinadi)
| Ma'lumot | Tavsif |
|----------|--------|
| `TELEGRAM_BOT_TOKEN` | BotFather dan olingan bot token |
| `TELEGRAM_CHAT_ID` | Arizalar boriladigan guruh yoki kanal ID |

### Bot yaratish yo'riqnomasi (mijozga beriladi)
1. Telegram da `@BotFather` ga `/newbot` yozing
2. Bot nomini kiriting (masalan: `KMB Arizalar Bot`)
3. Username kiriting (masalan: `kmb_leads_bot`)
4. Olingan tokenni saqlang
5. Botni kerakli Telegram guruhga admin sifatida qo'shing
6. Guruh ID ni aniqlang (bot orqali yoki `@userinfobot` bilan)

### Environment Variables
```env
TELEGRAM_BOT_TOKEN=123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11
TELEGRAM_CHAT_ID=-1001234567890
```

---

## 3. Telegram Xabar Formati

### Oddiy ariza (bemor arizasi)
```
📋 YANGI ARIZA #[ariza_raqami]

🌍 Til: UZ
👤 Ism: Abdullayev Jasur
🏳️ Davlat: O'zbekiston
📞 Telefon: +998901234567
📱 Qulay messenjer: Telegram
🏥 Yo'nalish: Onkologiya
📄 Manba sahifa: Tariflar — Diagnostika paketi
📝 Xabar: Onamga saraton tashxisi qo'yildi, Koreyada davolanish imkoniyatini bilmoqchiman

🕒 Koreya vaqti: 2026-11-25 14:30 (KST)
🕒 O'zbekiston vaqti: 2026-11-25 10:30 (UZT)

📲 Tezkor aloqa:
• Telegram: tg://resolve?phone=+998901234567
• WhatsApp: https://wa.me/998901234567
```

### B2B ariza (hamkorlik arizasi)
```
🤝 YANGI HAMKORLIK ARIZASI #[ariza_raqami]

🏢 Kompaniya: "Salomatlik" klinikasi
👤 Kontakt: Karimov Bobur
📧 Email: bobur@salomatlik.uz
📞 Telefon: +998901234567
🌍 Davlat: O'zbekiston
💼 Faoliyat: Klinika
📝 Xabar: Hamkorlik haqida gaplashmoqchimiz

🕒 Koreya vaqti: 2026-11-25 14:30 (KST)
🕒 O'zbekiston vaqti: 2026-11-25 10:30 (UZT)
```

### Xabar formatlash qoidalari
- **Format:** Telegram MarkdownV2 yoki HTML parse mode
- **Telefon:** `tg://resolve?phone=` va `https://wa.me/` havolalar bilan (bosiladigan)
- **Ariza raqami:** Avtomatik raqamlanadi (1 dan boshlab, o'sib boradi)
- **Vaqt:** Ikkala vaqt zonasida — Koreya (KST, UTC+9) va O'zbekiston (UZT, UTC+5)
- **Manba sahifa:** Ariza qaysi sahifadan yuborilganini aniq ko'rsatish
- **Qulay messenjer:** Foydalanuvchi tanlagan messenjer turi

---

## 4. API Endpoint

### `POST /api/leads`

**Request Body (JSON):**
```json
{
  "name": "Abdullayev Jasur",
  "country": "O'zbekiston",
  "phone": "+998901234567",
  "messenger": "telegram",
  "direction": "oncology",
  "message": "Onamga saraton tashxisi qo'yildi...",
  "source_page": "tariffs/diagnostika-paketi",
  "language": "uz",
  "turnstile_token": "XXXX",
  "type": "patient"
}
```

**Validatsiya (server-side):**

| Maydon | Qoida |
|--------|-------|
| `name` | Majburiy, 2–100 belgi, faqat harflar va probel |
| `country` | Ixtiyoriy (2-bosqichli formada majburiy), max 60 belgi |
| `phone` | Majburiy, xalqaro format (`+` bilan boshlanadi, 10–15 raqam) |
| `messenger` | Ixtiyoriy, enum: `telegram`, `whatsapp`, `kakaotalk`, `call` |
| `direction` | Ixtiyoriy, enum: 6 ta slug + `other` + `b2b` |
| `message` | Ixtiyoriy, max 1000 belgi, HTML tozalash (sanitize) |
| `source_page` | Avtomatik (yashirin maydon), max 200 belgi |
| `language` | Avtomatik, enum: `uz`, `ru`, `en`, `ko` |
| `turnstile_token` | Majburiy (Turnstile ishlatilsa), Cloudflare API bilan tekshiriladi |
| `type` | `patient` yoki `b2b` |

**Response (muvaffaqiyat):**
```json
{
  "success": true,
  "message": "Arizangiz qabul qilindi"
}
```

**Response (xato):**
```json
{
  "success": false,
  "errors": {
    "name": "Ism kiritilishi shart",
    "phone": "Telefon raqam noto'g'ri formatda"
  }
}
```

### Rate Limiting
- Bir IP dan: 3 ariza / 5 daqiqa
- Umumiy: 100 ariza / soat (DDoS himoya)
- Rate limit oshirilganda: HTTP 429 + `"Juda ko'p urinish. Biroz kutib qayta urinib ko'ring."` xabari

---

## 5. Ma'lumotlar Bazasi — LEADS Jadvali

```sql
CREATE TABLE leads (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  country       VARCHAR(60),
  phone         VARCHAR(20) NOT NULL,
  messenger     VARCHAR(20),
  direction     VARCHAR(50),
  message       TEXT,
  source_page   VARCHAR(200),
  language      VARCHAR(5) NOT NULL DEFAULT 'uz',
  type          VARCHAR(10) NOT NULL DEFAULT 'patient',
  is_read       BOOLEAN DEFAULT FALSE,
  telegram_sent BOOLEAN DEFAULT FALSE,
  created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_leads_created_at ON leads(created_at DESC);
CREATE INDEX idx_leads_is_read ON leads(is_read);
```

**Muhim maydonlar:**
- `is_read` — admin panelda ochilganda `true` ga o'zgaradi
- `telegram_sent` — Telegram ga xabar muvaffaqiyatli yuborilganda `true`
- Agar Telegram yuborish xato bo'lsa — `telegram_sent = false` qoladi, 5 daqiqadan keyin retry qilinadi (max 3 marta)

---

## 6. Xato Holatlari va Fallback

| Holat | Xulq-atvor |
|-------|-----------|
| Telegram API vaqtinchalik ishlamasa | Ariza bazaga saqlanadi, `telegram_sent = false`. Background job 5 daqiqadan keyin qayta urinadi (max 3 marta). |
| Turnstile tekshiruvi o'tmasa | Ariza qabul qilinmaydi, foydalanuvchiga xato ko'rsatiladi |
| Validatsiya xatosi | 422 HTTP status, xato maydonlari ko'rsatiladi |
| Rate limit | 429 HTTP status, foydalanuvchiga kutish xabari |
| Server xatosi | 500 HTTP status, umumiy xato xabari. Server loglariga yoziladi. |
