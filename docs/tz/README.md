# KMB Texnik Topshiriq — Modullar Indeksi

> **AI Agent uchun:** Har bir modul mustaqil o'qiladi. Loyihani qurish uchun avval `00` modulni o'qi (umumiy qoidalar), keyin kerakli sahifa modulini (`01`–`07`) o'qi, keyin `08`–`11` modullarni o'qi. Hech qachon bitta moduldan boshqasiga "taxmin qilib" o'tma — har bir modul o'z ichida to'liq.

## Modullar Ro'yxati

| # | Fayl | Mazmuni |
|---|------|---------|
| 00 | [00_LOYIHA_PASPORTI.md](./00_LOYIHA_PASPORTI.md) | Loyiha identifikatsiyasi, biznes maqsadlar, auditoriya, brend, qamrov, shartnoma shartlari |
| 01 | [01_BOSH_SAHIFA.md](./01_BOSH_SAHIFA.md) | Bosh sahifa (`/[lang]`) — har bir blok batafsil |
| 02 | [02_TIBBIY_YONALISHLAR.md](./02_TIBBIY_YONALISHLAR.md) | Tibbiy yo'nalishlar ro'yxat sahifasi + har bir yo'nalish ichki sahifasi |
| 03 | [03_TARIFLAR.md](./03_TARIFLAR.md) | Tariflar va paketlar sahifasi |
| 04 | [04_KUTUBXONA.md](./04_KUTUBXONA.md) | Tibbiy kutubxona / Blog / Video sahifasi |
| 05 | [05_SHARHLAR.md](./05_SHARHLAR.md) | Mijozlar fikri / Sharhlar sahifasi |
| 06 | [06_BIZ_HAQIMIZDA.md](./06_BIZ_HAQIMIZDA.md) | Biz haqimizda + Hamkorlar/B2B sahifasi |
| 07 | [07_ALOQA.md](./07_ALOQA.md) | Aloqa sahifasi |
| 08 | [08_ADMIN_PANEL.md](./08_ADMIN_PANEL.md) | Admin panel (CMS) funksional talablari |
| 09 | [09_TELEGRAM_INTEGRATSIYA.md](./09_TELEGRAM_INTEGRATSIYA.md) | Ariza → Telegram xabar zanjiri |
| 10 | [10_TILLAR_VA_SEO.md](./10_TILLAR_VA_SEO.md) | 4 til tizimi, URL routing, SEO, OpenGraph |
| 11 | [11_TEXNIK_TALABLAR.md](./11_TEXNIK_TALABLAR.md) | Texnologik stek, responsive, performance, xavfsizlik |

## Qo'llab-quvvatlash Hujjatlari

| Fayl | Mazmuni |
|------|---------|
| [../implementation_plan.md](../implementation_plan.md) | Bosqichma-bosqich ish rejasi (20 kunlik) |
| [../task.md](../task.md) | Vazifalar ro'yxati (checkbox formatda) |
| [../system_architecture.md](../system_architecture.md) | Tizim arxitekturasi, DB sxemasi, API endpointlar |
| [../deployment_guide.md](../deployment_guide.md) | Deploy qo'llanmasi (hosting, domen, SSL) |
| [../walkthrough.md](../walkthrough.md) | Foydalanuvchi yo'riqnomasi (admin panel qo'llanmasi) |

## Umumiy Elementlar (Barcha Sahifalarda)

> Har bir sahifa modulida takrorlanmasligi uchun shu yerda bir marta belgilanadi.

### Header (Yuqori panel)
- **Chapda:** `K-Travel Agency | Korea Medical Bridge (KMB)` logotipi (SVG/PNG, oq va rangli varianti)
- **Markazda navigatsiya:** `Bosh sahifa` · `Tibbiy yo'nalishlar` · `Tariflar` · `Tibbiy kutubxona` · `Sharhlar` · `Biz haqimizda` · `Aloqa`
- **O'ngda:** Til tanlagich (`O'Z | РУ | EN | 한국어`) + `"Bepul maslahat"` CTA tugmasi (zumrad-yashil `#059669`, bosilganda ariza modal ochiladi)
- **Mobilda (< 768px):** Hamburger menyu, til tanlagich va CTA tugma headerda qoladi

### Suzuvchi Aloqa Vidjeti (Floating Widget)
- **Joylashuvi:** Pastki-o'ng burchak, `position: fixed`, `z-index: 1000`
- **Tugmalar (yuqoridan pastga):**
  1. Telegram — `https://t.me/koreamedicalbridge` yoki `tg://resolve?domain=koreamedicalbridge`
  2. WhatsApp — `https://wa.me/821067805101`
  3. KakaoTalk — mijozdan olinadigan havola
- **Xulq-atvor:** Dastlab faqat ikonka ko'rinadi, bosilganda 3 ta tugma ochiladi (accordion). Mobilda scroll qilganda yashirilmaydi.

### Footer
- **Ustun 1 — Kompaniya:** Logo, 1-2 qator tavsif, litsenziya eslatmasi: *"Koreya Respublikasi Sog'liqni saqlash va farovonlik vazirligi tomonidan rasmiy ro'yxatdan o'tgan tashkilot"*
- **Ustun 2 — Tezkor havolalar:** Barcha sahifalar nomlari (ichki linklar)
- **Ustun 3 — Aloqa:** Ofis telefoni `+82-31-884-5101`, Mobil `+82-10-6780-5101`, manzil (qisqa), Telegram/WhatsApp/KakaoTalk ikonkalari
- **Pastki chiziq:** `© 2026 K-Travel Agency | Korea Medical Bridge (KMB)` · `Maxfiylik siyosati` havolasi
- **Tibbiy ogohlantirish (Medical Disclaimer):** *"Saytdagi ma'lumotlar faqat ma'lumot berish maqsadida taqdim etilgan bo'lib, tibbiy tashxis yoki davolash o'rnini bosmaydi. Har qanday qaror qabul qilishdan oldin shifokor bilan maslahatlashing."* (barcha 4 tilda)
