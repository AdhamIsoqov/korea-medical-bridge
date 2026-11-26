# Deployment Guide: K-Travel Agency | KMB

> **Maqsad:** Tayyor Next.js ilovasini mijozning serveriga (VPS yoki Vercel) joylashtirish, domen va SSL ulash.

---

## 1. Zarur Environment Variables (`.env`)

```env
# Ma'lumotlar bazasi (PostgreSQL)
DATABASE_URL="postgresql://user:password@localhost:5432/kmb_db?schema=public"

# Ilova URL (canonical va hreflang uchun majburiy)
NEXT_PUBLIC_SITE_URL="https://kmb-korea.com"

# Admin Autentifikatsiya
AUTH_SECRET="kamida-32-belgili-tasodifiy-maxfiy-kalit"

# Telegram Bot Integratsiyasi
TELEGRAM_BOT_TOKEN="123456:ABC-DEF..."
TELEGRAM_CHAT_ID="-1001234567890"

# Spam himoya (Cloudflare Turnstile)
NEXT_PUBLIC_TURNSTILE_SITE_KEY="0x4AAA..."
TURNSTILE_SECRET_KEY="0x4AAA..."
```

---

## 2. VPS (Ubuntu 22.04/24.04) da Joylashtirish (Tavsiya etiladi: ~$5–$8/oy)

1. **Tizimni tayyorlash:** Node.js 20 LTS, PostgreSQL 16, Nginx, PM2 va Certbot o'rnatiladi.
2. **Bazani yaratish:**
   ```bash
   sudo -u postgres createdb kmb_db
   ```
3. **Loyihani build qilish:**
   ```bash
   npm ci
   npx prisma migrate deploy
   npx prisma db seed
   npm run build
   ```
4. **PM2 orqali ishga tushirish:**
   ```bash
   pm2 start npm --name "kmb-web" -- start
   pm2 save && pm2 startup
   ```
5. **Nginx Reverse Proxy & SSL:**
   - Domen A-record server IP siga yo'naltiriladi.
   - Nginx `localhost:3000` ga proxy qiladi (`/public/uploads` uchun `client_max_body_size 10M;`).
   - `sudo certbot --nginx -d kmb-korea.com -d www.kmb-korea.com` orqali bepul SSL o'rnatiladi.

---

## 3. Production Tekshiruvi (Launch Checklist)
- [ ] `https://` majburiy ishlayapti (`http://` avtomatik redirect qiladi)
- [ ] Admin panelga `/admin/login` orqali kirish ishlayapti, default parol o'zgartirilgan
- [ ] Test ariza yuborilganda Telegram guruhga 5 soniya ichida xabar keldi
- [ ] `sitemap.xml` va `robots.txt` to'g'ri domen bilan ochilmoqda
- [ ] Rasm yuklash (`/api/upload`) WebP fayl saqlamoqda
