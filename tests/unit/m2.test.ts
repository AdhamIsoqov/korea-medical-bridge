import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { NextRequest } from 'next/server';
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { prisma } from '@/lib/prisma';
import {
  checkLeadRateLimit,
  getClientIp,
  resetRateLimiters,
} from '@/lib/rate-limit';
import { verifyHoneypot, verifyTurnstile } from '@/lib/turnstile';
import {
  clearMockTelegramMessages,
  formatLeadTelegramMessage,
  getMockTelegramMessages,
  sendTelegramMessage,
} from '@/lib/telegram';
import { ADMIN_SESSION_COOKIE, resetLoginAttempts } from '@/lib/auth';
import { UPLOAD_DIR } from '@/lib/upload';

import { POST as submitLead } from '@/app/api/leads/route';
import { POST as uploadFile } from '@/app/api/upload/route';
import { GET as serveUpload } from '@/app/uploads/[filename]/route';
import { POST as adminLogin } from '@/app/api/admin/auth/login/route';
import { POST as adminLogout } from '@/app/api/admin/auth/logout/route';
import { GET as getDashboard } from '@/app/api/admin/dashboard/route';
import * as leadsRoute from '@/app/api/admin/leads/route';
import { PATCH as markLeadRead } from '@/app/api/admin/leads/[id]/read/route';
import {
  GET as getDirections,
  PATCH as reorderDirections,
  POST as createDirection,
} from '@/app/api/admin/directions/route';
import {
  DELETE as deleteDirection,
  GET as getDirectionById,
  PUT as updateDirection,
} from '@/app/api/admin/directions/[id]/route';
import { GET as getTariffs, POST as createTariff } from '@/app/api/admin/tariffs/route';
import {
  DELETE as deleteTariff,
  PUT as updateTariff,
} from '@/app/api/admin/tariffs/[id]/route';
import { GET as getLibrary, POST as createArticle } from '@/app/api/admin/library/route';
import {
  DELETE as deleteArticle,
  PUT as updateArticle,
} from '@/app/api/admin/library/[id]/route';
import { GET as getReviews, POST as createReview } from '@/app/api/admin/reviews/route';
import {
  DELETE as deleteReview,
  PUT as updateReview,
} from '@/app/api/admin/reviews/[id]/route';
import { GET as getClinics, POST as createClinic } from '@/app/api/admin/clinics/route';
import {
  DELETE as deleteClinic,
  PUT as updateClinic,
} from '@/app/api/admin/clinics/[id]/route';
import { GET as getTeam, POST as createTeamMember } from '@/app/api/admin/team/route';
import {
  DELETE as deleteTeamMember,
  PUT as updateTeamMember,
} from '@/app/api/admin/team/[id]/route';
import { GET as getSettings, PUT as updateSettings } from '@/app/api/admin/settings/route';

function makeJsonReq(
  url: string,
  method: string,
  body?: unknown,
  headers: Record<string, string> = {}
): NextRequest {
  return new NextRequest(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

function extractSessionCookie(res: Response): string {
  const setCookie = res.headers.get('set-cookie') || '';
  const match = setCookie.match(new RegExp(`${ADMIN_SESSION_COOKIE}=([^;]+)`));
  return match ? `${ADMIN_SESSION_COOKIE}=${match[1]}` : '';
}

async function loginAsAdmin(ip = '10.10.10.1'): Promise<string> {
  const email = process.env.ADMIN_DEFAULT_EMAIL || 'admin@kmb-korea.com';
  const password = process.env.ADMIN_DEFAULT_PASSWORD || 'AdminKmb2026!';
  const res = await adminLogin(
    makeJsonReq(
      'http://localhost:3000/api/admin/auth/login',
      'POST',
      { email, password },
      { 'x-forwarded-for': ip }
    )
  );
  expect(res.status).toBe(200);
  const cookie = extractSessionCookie(res);
  expect(cookie).toContain(`${ADMIN_SESSION_COOKIE}=`);
  return cookie;
}

describe('M2 API, Security, Telegram, Upload & Admin CMS', () => {
  const createdLeadIds: number[] = [];
  const createdDirectionIds: number[] = [];
  const createdTariffIds: number[] = [];
  const createdArticleIds: number[] = [];
  const createdReviewIds: number[] = [];
  const createdClinicIds: number[] = [];
  const createdTeamIds: number[] = [];
  const createdUploadFiles: string[] = [];
  let originalSettingsSnapshot: Array<{ key: string; value: string }> | null = null;

  const origEnv = {
    TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
    TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN,
    TELEGRAM_CHAT_ID: process.env.TELEGRAM_CHAT_ID,
    TELEGRAM_MODE: process.env.TELEGRAM_MODE,
    COOKIE_SECURE: process.env.COOKIE_SECURE,
  };

  beforeEach(() => {
    resetRateLimiters();
    resetLoginAttempts();
    clearMockTelegramMessages();
    delete process.env.TURNSTILE_SECRET_KEY;
    delete process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_CHAT_ID;
    process.env.TELEGRAM_MODE = 'mock';
    process.env.COOKIE_SECURE = 'false';
  });

  afterEach(async () => {
    vi.restoreAllMocks();

    process.env.TURNSTILE_SECRET_KEY = origEnv.TURNSTILE_SECRET_KEY;
    process.env.TELEGRAM_BOT_TOKEN = origEnv.TELEGRAM_BOT_TOKEN;
    process.env.TELEGRAM_CHAT_ID = origEnv.TELEGRAM_CHAT_ID;
    process.env.TELEGRAM_MODE = origEnv.TELEGRAM_MODE;
    process.env.COOKIE_SECURE = origEnv.COOKIE_SECURE;

    if (createdLeadIds.length) {
      await prisma.lead.deleteMany({ where: { id: { in: createdLeadIds.splice(0) } } });
    }
    if (createdDirectionIds.length) {
      await prisma.direction.deleteMany({
        where: { id: { in: createdDirectionIds.splice(0) } },
      });
    }
    if (createdTariffIds.length) {
      await prisma.tariff.deleteMany({ where: { id: { in: createdTariffIds.splice(0) } } });
    }
    if (createdArticleIds.length) {
      await prisma.article.deleteMany({
        where: { id: { in: createdArticleIds.splice(0) } },
      });
    }
    if (createdReviewIds.length) {
      await prisma.review.deleteMany({ where: { id: { in: createdReviewIds.splice(0) } } });
    }
    if (createdClinicIds.length) {
      await prisma.clinic.deleteMany({ where: { id: { in: createdClinicIds.splice(0) } } });
    }
    if (createdTeamIds.length) {
      await prisma.teamMember.deleteMany({
        where: { id: { in: createdTeamIds.splice(0) } },
      });
    }
    for (const fname of createdUploadFiles.splice(0)) {
      await fs.unlink(path.join(UPLOAD_DIR, fname)).catch(() => undefined);
    }

    if (originalSettingsSnapshot) {
      await prisma.$transaction(
        originalSettingsSnapshot.map((item) =>
          prisma.siteSetting.upsert({
            where: { key: item.key },
            update: { value: item.value },
            create: { key: item.key, value: item.value },
          })
        )
      );
      originalSettingsSnapshot = null;
    }
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('1. Rate Limiter (`lib/rate-limit.ts`)', () => {
    it('allows 3 requests per 5min per IP, blocks 4th, isolates IPs, and enforces 100/hr global', () => {
      const ipA = '203.0.113.10';
      const ipB = '203.0.113.11';

      expect(checkLeadRateLimit(ipA).allowed).toBe(true);
      expect(checkLeadRateLimit(ipA).allowed).toBe(true);
      expect(checkLeadRateLimit(ipA).allowed).toBe(true);
      const blocked = checkLeadRateLimit(ipA);
      expect(blocked.allowed).toBe(false);
      expect(blocked.reason).toBe('ip');

      // Different IP is unaffected
      expect(checkLeadRateLimit(ipB).allowed).toBe(true);

      // Reset and test global 100/hr cap across distinct IPs
      resetRateLimiters();
      for (let i = 0; i < 100; i++) {
        const res = checkLeadRateLimit(`198.51.100.${i}`);
        expect(res.allowed).toBe(true);
      }
      const globalBlocked = checkLeadRateLimit('198.51.100.250');
      expect(globalBlocked.allowed).toBe(false);
      expect(globalBlocked.reason).toBe('global');
    });

    it('extracts client IP from x-forwarded-for, x-real-ip, and fallback', () => {
      const req1 = new Request('http://localhost/api/leads', {
        headers: { 'x-forwarded-for': ' 1.2.3.4 , 5.6.7.8' },
      });
      expect(getClientIp(req1)).toBe('1.2.3.4');

      const req2 = new Request('http://localhost/api/leads', {
        headers: { 'x-real-ip': '9.8.7.6' },
      });
      expect(getClientIp(req2)).toBe('9.8.7.6');

      const req3 = new Request('http://localhost/api/leads');
      expect(getClientIp(req3)).toBe('127.0.0.1');
    });
  });

  describe('2. Turnstile & Honeypot (`lib/turnstile.ts`)', () => {
    it('rejects non-empty honeypot', () => {
      expect(verifyHoneypot('')).toBe(true);
      expect(verifyHoneypot(undefined)).toBe(true);
      expect(verifyHoneypot('bot-filled')).toBe(false);
    });

    it('accepts mock-turnstile-token in mock mode but strictly rejects it when real secret is set', async () => {
      const mockRes = await verifyTurnstile('mock-turnstile-token');
      expect(mockRes.ok).toBe(true);
      expect(mockRes.mocked).toBe(true);

      process.env.TURNSTILE_SECRET_KEY = '0x4AAAAAA_REAL_SECRET_KEY';
      const rejectedMock = await verifyTurnstile('mock-turnstile-token');
      expect(rejectedMock.ok).toBe(false);
      expect(rejectedMock.reason).toBe('missing_or_mock_token');

      const rejectedEmpty = await verifyTurnstile('');
      expect(rejectedEmpty.ok).toBe(false);

      const fetchSpy = vi
        .spyOn(globalThis, 'fetch')
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ success: true }), { status: 200 })
        );
      const validReal = await verifyTurnstile('valid-cf-token', '1.2.3.4');
      expect(validReal.ok).toBe(true);
      expect(validReal.mocked).toBe(false);
      expect(fetchSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('3. Telegram Formatter, Mock Capture & Retries (`lib/telegram.ts`)', () => {
    it('formats Patient and B2B messages with KST/UZT, deep links, and HTML escaping', () => {
      const patientMsg = formatLeadTelegramMessage({
        id: 42,
        name: 'Ali <script>alert(1)</script>',
        country: "O'zbekiston",
        phone: '+998901234567',
        messenger: 'telegram',
        direction: 'oncology',
        tariffName: 'Standart',
        message: 'Test & <b>bold</b>',
        sourcePage: '/uz/tariffs',
        language: 'uz',
        type: 'patient',
        createdAt: new Date('2026-11-26T05:30:00Z'),
      });
      expect(patientMsg).toContain('📋 <b>YANGI ARIZA #42</b>');
      expect(patientMsg).toContain('2026-11-26 14:30 (KST)');
      expect(patientMsg).toContain('2026-11-26 10:30 (UZT)');
      expect(patientMsg).toContain('tg://resolve?phone=+998901234567');
      expect(patientMsg).toContain('https://wa.me/998901234567');
      expect(patientMsg).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
      expect(patientMsg).toContain('Test &amp; &lt;b&gt;bold&lt;/b&gt;');

      const b2bMsg = formatLeadTelegramMessage({
        id: 99,
        name: 'Karimov Bobur',
        country: "O'zbekiston",
        phone: '+998901112233',
        sourcePage: '/uz/partners',
        type: 'b2b',
        companyName: 'Salomatlik Klinikasi',
        email: 'partner@salomatlik.uz',
        activityType: 'Klinika',
        message: 'Hamkorlik taklifi',
        createdAt: new Date('2026-11-26T05:30:00Z'),
      });
      expect(b2bMsg).toContain('🤝 <b>YANGI HAMKORLIK ARIZASI #99</b>');
      expect(b2bMsg).toContain('Salomatlik Klinikasi');
      expect(b2bMsg).toContain('partner@salomatlik.uz');
    });

    it('captures mock messages and retries up to 3 attempts on live failure', async () => {
      const mockResult = await sendTelegramMessage('Mock hello');
      expect(mockResult).toEqual({ sent: true, mocked: true, attempts: 1 });
      expect(getMockTelegramMessages()).toHaveLength(1);

      process.env.TELEGRAM_BOT_TOKEN = '123456:TEST_TOKEN';
      process.env.TELEGRAM_CHAT_ID = '-100999888';
      process.env.TELEGRAM_MODE = 'live';

      const fetchSpy = vi
        .spyOn(globalThis, 'fetch')
        .mockResolvedValue(new Response(JSON.stringify({ ok: false }), { status: 502 }));

      const liveFail = await sendTelegramMessage('Live fail', { maxRetries: 3 });
      expect(liveFail.sent).toBe(false);
      expect(liveFail.mocked).toBe(false);
      expect(liveFail.attempts).toBe(3);
      expect(fetchSpy).toHaveBeenCalledTimes(3);
    });
  });

  describe('4. Public Lead API (`POST /api/leads`)', () => {
    it('persists patient and B2B leads, accepts source_page alias, validates inputs, and rate limits 4th call', async () => {
      const patientRes = await submitLead(
        makeJsonReq(
          'http://localhost:3000/api/leads',
          'POST',
          {
            name: 'Jasur Abdullayev',
            country: 'uz',
            phone: '998901234567',
            messenger: 'telegram',
            direction: 'check-up',
            tariffName: 'Standart',
            message: 'Salom <script>evil()</script>',
            source_page: '/uz/directions/check-up',
            language: 'uz',
            type: 'patient',
            privacyAccepted: true,
            honeypot: '',
            turnstile_token: 'mock-turnstile-token',
          },
          { 'x-forwarded-for': '192.0.2.10' }
        )
      );
      expect(patientRes.status).toBe(201);
      const patientJson = (await patientRes.json()) as {
        success: boolean;
        leadId: number;
        telegramSent: boolean;
      };
      expect(patientJson.success).toBe(true);
      expect(patientJson.telegramSent).toBe(true);
      createdLeadIds.push(patientJson.leadId);

      const savedLead = await prisma.lead.findUnique({ where: { id: patientJson.leadId } });
      expect(savedLead?.phone).toBe('+998901234567');
      expect(savedLead?.sourcePage).toBe('/uz/directions/check-up');
      expect(savedLead?.message).not.toContain('<script>');

      const b2bRes = await submitLead(
        makeJsonReq(
          'http://localhost:3000/api/leads',
          'POST',
          {
            name: 'Bobur Karimov',
            country: 'uz',
            phone: '+998907654321',
            sourcePage: '/uz/partners',
            language: 'uz',
            type: 'b2b',
            companyName: 'MedBridge Partner',
            email: 'bobur@partner.uz',
            activityType: 'Turizm agentligi',
            message: 'B2B hamkorlik',
            privacyAccepted: true,
            honeypot: '',
            turnstile_token: 'mock-turnstile-token',
          },
          { 'x-forwarded-for': '192.0.2.10' }
        )
      );
      expect(b2bRes.status).toBe(201);
      const b2bJson = (await b2bRes.json()) as { leadId: number };
      createdLeadIds.push(b2bJson.leadId);

      // Live telegram failure leaves telegramSent = false without failing 201
      process.env.TELEGRAM_BOT_TOKEN = '12345:LIVE';
      process.env.TELEGRAM_CHAT_ID = '-100111';
      process.env.TELEGRAM_MODE = 'live';
      vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('timeout'));

      const thirdRes = await submitLead(
        makeJsonReq(
          'http://localhost:3000/api/leads',
          'POST',
          {
            name: 'Uchinchi Ariza',
            phone: '+998909998877',
            privacyAccepted: true,
            turnstile_token: 'mock-turnstile-token',
          },
          { 'x-forwarded-for': '192.0.2.10' }
        )
      );
      expect(thirdRes.status).toBe(201);
      const thirdJson = (await thirdRes.json()) as { leadId: number; telegramSent: boolean };
      createdLeadIds.push(thirdJson.leadId);
      expect(thirdJson.telegramSent).toBe(false);
      const failedLead = await prisma.lead.findUnique({ where: { id: thirdJson.leadId } });
      expect(failedLead?.telegramSent).toBe(false);

      // 4th request from same IP -> 429
      const fourthRes = await submitLead(
        makeJsonReq(
          'http://localhost:3000/api/leads',
          'POST',
          {
            name: 'Fourth Blocked',
            phone: '+998901112233',
            privacyAccepted: true,
          },
          { 'x-forwarded-for': '192.0.2.10' }
        )
      );
      expect(fourthRes.status).toBe(429);

      // Honeypot & invalid payload -> 422
      const botRes = await submitLead(
        makeJsonReq(
          'http://localhost:3000/api/leads',
          'POST',
          {
            name: 'Bot',
            phone: '+998901112233',
            privacyAccepted: true,
            honeypot: 'http://spam.example',
          },
          { 'x-forwarded-for': '192.0.2.99' }
        )
      );
      expect(botRes.status).toBe(422);
    });
  });

  describe('5. Auth, Brute-Force Lockout, Cookies, CSRF & 401 Enforcement', () => {
    it('sets HttpOnly SameSite=Lax cookie with conditional Secure, enforces 5-fail 429 lockout per IP, and clears on logout', async () => {
      const email = process.env.ADMIN_DEFAULT_EMAIL || 'admin@kmb-korea.com';
      const password = process.env.ADMIN_DEFAULT_PASSWORD || 'AdminKmb2026!';

      // Secure=false on HTTP
      const loginHttp = await adminLogin(
        makeJsonReq(
          'http://localhost:3000/api/admin/auth/login',
          'POST',
          { email, password },
          { 'x-forwarded-for': '10.0.0.1' }
        )
      );
      expect(loginHttp.status).toBe(200);
      const cookieHttp = loginHttp.headers.get('set-cookie') || '';
      expect(cookieHttp).toContain('HttpOnly');
      expect(cookieHttp.toLowerCase()).toContain('samesite=lax');
      expect(cookieHttp).not.toContain('; Secure');

      // Secure=true when COOKIE_SECURE=true
      process.env.COOKIE_SECURE = 'true';
      const loginHttps = await adminLogin(
        makeJsonReq(
          'http://localhost:3000/api/admin/auth/login',
          'POST',
          { email, password },
          { 'x-forwarded-for': '10.0.0.2' }
        )
      );
      expect(loginHttps.headers.get('set-cookie') || '').toContain('Secure');
      process.env.COOKIE_SECURE = 'false';

      // Brute-force lockout after 5 consecutive failures on IP 10.0.0.50
      for (let i = 1; i <= 4; i++) {
        const failRes = await adminLogin(
          makeJsonReq(
            'http://localhost:3000/api/admin/auth/login',
            'POST',
            { email, password: 'WrongPassword!' },
            { 'x-forwarded-for': '10.0.0.50' }
          )
        );
        expect(failRes.status).toBe(401);
      }
      const fifthFail = await adminLogin(
        makeJsonReq(
          'http://localhost:3000/api/admin/auth/login',
          'POST',
          { email, password: 'WrongPassword!' },
          { 'x-forwarded-for': '10.0.0.50' }
        )
      );
      expect(fifthFail.status).toBe(429);

      // Even correct password is blocked on 10.0.0.50 during lockout
      const blockedCorrect = await adminLogin(
        makeJsonReq(
          'http://localhost:3000/api/admin/auth/login',
          'POST',
          { email, password },
          { 'x-forwarded-for': '10.0.0.50' }
        )
      );
      expect(blockedCorrect.status).toBe(429);

      // Separate IP 10.0.0.51 can still log in cleanly
      const separateIpLogin = await adminLogin(
        makeJsonReq(
          'http://localhost:3000/api/admin/auth/login',
          'POST',
          { email, password },
          { 'x-forwarded-for': '10.0.0.51' }
        )
      );
      expect(separateIpLogin.status).toBe(200);

      // Logout clears cookie
      const logoutRes = await adminLogout(
        makeJsonReq('http://localhost:3000/api/admin/auth/logout', 'POST')
      );
      expect(logoutRes.status).toBe(200);
      expect(logoutRes.headers.get('set-cookie') || '').toContain('Max-Age=0');
    });

    it('returns 401 on all unauthenticated admin & upload routes and 403 on cross-site CSRF mutations', async () => {
      const dummyId = { params: Promise.resolve({ id: '1' }) };
      const unauthChecks = await Promise.all([
        uploadFile(new NextRequest('http://localhost:3000/api/upload', { method: 'POST' })),
        getDashboard(makeJsonReq('http://localhost:3000/api/admin/dashboard', 'GET')),
        leadsRoute.GET(makeJsonReq('http://localhost:3000/api/admin/leads', 'GET')),
        markLeadRead(makeJsonReq('http://localhost:3000/api/admin/leads/1/read', 'PATCH'), dummyId),
        getDirections(makeJsonReq('http://localhost:3000/api/admin/directions', 'GET')),
        createDirection(makeJsonReq('http://localhost:3000/api/admin/directions', 'POST', {})),
        getTariffs(makeJsonReq('http://localhost:3000/api/admin/tariffs', 'GET')),
        createTariff(makeJsonReq('http://localhost:3000/api/admin/tariffs', 'POST', {})),
        getLibrary(makeJsonReq('http://localhost:3000/api/admin/library', 'GET')),
        createArticle(makeJsonReq('http://localhost:3000/api/admin/library', 'POST', {})),
        getReviews(makeJsonReq('http://localhost:3000/api/admin/reviews', 'GET')),
        createReview(makeJsonReq('http://localhost:3000/api/admin/reviews', 'POST', {})),
        getClinics(makeJsonReq('http://localhost:3000/api/admin/clinics', 'GET')),
        createClinic(makeJsonReq('http://localhost:3000/api/admin/clinics', 'POST', {})),
        getTeam(makeJsonReq('http://localhost:3000/api/admin/team', 'GET')),
        createTeamMember(makeJsonReq('http://localhost:3000/api/admin/team', 'POST', {})),
        getSettings(makeJsonReq('http://localhost:3000/api/admin/settings', 'GET')),
        updateSettings(makeJsonReq('http://localhost:3000/api/admin/settings', 'PUT', {})),
      ]);

      for (const res of unauthChecks) {
        expect(res.status).toBe(401);
      }

      const cookie = await loginAsAdmin();
      const csrfBlocked = await createDirection(
        makeJsonReq(
          'http://localhost:3000/api/admin/directions',
          'POST',
          { slug: 'csrf-test', name_uz: 'Test' },
          {
            cookie,
            origin: 'https://evil-attacker.example',
          }
        )
      );
      expect(csrfBlocked.status).toBe(403);
    });
  });

  describe('6. File Upload (`POST /api/upload`, `sharp` WebP, Magic Bytes & `/uploads/[filename]`)', () => {
    it('resizes >1920px PNG to <=1920px WebP, accepts PDF, serves via /uploads/, and blocks spoofed/oversized files', async () => {
      const cookie = await loginAsAdmin();

      // 1. Real 2400x1200 PNG -> WebP <= 1920px
      const bigPng = await sharp({
        create: {
          width: 2400,
          height: 1200,
          channels: 3,
          background: { r: 29, g: 78, b: 216 },
        },
      })
        .png()
        .toBuffer();

      const fdImg = new FormData();
      fdImg.append('file', new File([new Uint8Array(bigPng)], 'test.png', { type: 'image/png' }));

      const uploadImgRes = await uploadFile(
        new NextRequest('http://localhost:3000/api/upload', {
          method: 'POST',
          headers: { cookie },
          body: fdImg,
        })
      );
      expect(uploadImgRes.status).toBe(201);
      const imgJson = (await uploadImgRes.json()) as {
        success: boolean;
        url: string;
        filename: string;
        mimeType: string;
      };
      expect(imgJson.success).toBe(true);
      expect(imgJson.url).toMatch(/^\/uploads\/[a-f0-9-]+\.webp$/);
      expect(imgJson.mimeType).toBe('image/webp');
      createdUploadFiles.push(imgJson.filename);

      const savedBuf = await fs.readFile(path.join(UPLOAD_DIR, imgJson.filename));
      const meta = await sharp(savedBuf).metadata();
      expect(meta.format).toBe('webp');
      expect(meta.width).toBe(1920);

      // Verify /uploads/[filename] route serves HTTP 200
      const servedRes = await serveUpload(
        new NextRequest(`http://localhost:3000${imgJson.url}`),
        { params: Promise.resolve({ filename: imgJson.filename }) }
      );
      expect(servedRes.status).toBe(200);
      expect(servedRes.headers.get('content-type')).toBe('image/webp');

      // 2. Valid PDF
      const pdfBytes = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF');
      const fdPdf = new FormData();
      fdPdf.append(
        'file',
        new File([new Uint8Array(pdfBytes)], 'license.pdf', { type: 'application/pdf' })
      );
      const uploadPdfRes = await uploadFile(
        new NextRequest('http://localhost:3000/api/upload', {
          method: 'POST',
          headers: { cookie },
          body: fdPdf,
        })
      );
      expect(uploadPdfRes.status).toBe(201);
      const pdfJson = (await uploadPdfRes.json()) as { filename: string; mimeType: string };
      expect(pdfJson.mimeType).toBe('application/pdf');
      createdUploadFiles.push(pdfJson.filename);

      // 3. Reject spoofed MIME (HTML claiming image/png) and SVG
      const fdSpoof = new FormData();
      fdSpoof.append(
        'file',
        new File([Buffer.from('<html><script>alert(1)</script></html>')], 'evil.png', {
          type: 'image/png',
        })
      );
      const spoofRes = await uploadFile(
        new NextRequest('http://localhost:3000/api/upload', {
          method: 'POST',
          headers: { cookie },
          body: fdSpoof,
        })
      );
      expect(spoofRes.status).toBe(422);

      const fdSvg = new FormData();
      fdSvg.append(
        'file',
        new File([Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>')], 'logo.svg', {
          type: 'image/svg+xml',
        })
      );
      const svgRes = await uploadFile(
        new NextRequest('http://localhost:3000/api/upload', {
          method: 'POST',
          headers: { cookie },
          body: fdSvg,
        })
      );
      expect(svgRes.status).toBe(422);

      // 4. Reject >2MB image (fake PNG header + >2MB payload)
      const hugePng = Buffer.alloc(2 * 1024 * 1024 + 100);
      hugePng[0] = 0x89;
      hugePng[1] = 0x50;
      hugePng[2] = 0x4e;
      hugePng[3] = 0x47;
      hugePng[4] = 0x0d;
      hugePng[5] = 0x0a;
      hugePng[6] = 0x1a;
      hugePng[7] = 0x0a;
      const fdHuge = new FormData();
      fdHuge.append('file', new File([new Uint8Array(hugePng)], 'huge.png', { type: 'image/png' }));
      const hugeRes = await uploadFile(
        new NextRequest('http://localhost:3000/api/upload', {
          method: 'POST',
          headers: { cookie },
          body: fdHuge,
        })
      );
      expect(hugeRes.status).toBe(413);
    });
  });

  describe('7. Admin Leads (Read-Only + isRead), Full CRUD & Settings Round-Trip', () => {
    it('keeps leads strictly read-only and marks isRead=true via PATCH /read', async () => {
      const cookie = await loginAsAdmin();

      // Confirm no POST/PUT/DELETE handlers on /api/admin/leads
      expect('POST' in leadsRoute).toBe(false);
      expect('PUT' in leadsRoute).toBe(false);
      expect('DELETE' in leadsRoute).toBe(false);

      const leadRes = await submitLead(
        makeJsonReq(
          'http://localhost:3000/api/leads',
          'POST',
          {
            name: 'M2 Read Test',
            phone: '+998901239988',
            direction: 'orthopedics',
            language: 'ru',
            privacyAccepted: true,
          },
          { 'x-forwarded-for': '198.51.100.77' }
        )
      );
      const { leadId } = (await leadRes.json()) as { leadId: number };
      createdLeadIds.push(leadId);

      const listRes = await leadsRoute.GET(
        makeJsonReq('http://localhost:3000/api/admin/leads?q=M2%20Read', 'GET', undefined, {
          cookie,
        })
      );
      expect(listRes.status).toBe(200);
      const listJson = (await listRes.json()) as {
        leads: Array<{ id: number; isRead: boolean }>;
      };
      expect(listJson.leads.some((l) => l.id === leadId && !l.isRead)).toBe(true);

      const readRes = await markLeadRead(
        makeJsonReq(`http://localhost:3000/api/admin/leads/${leadId}/read`, 'PATCH', undefined, {
          cookie,
        }),
        { params: Promise.resolve({ id: String(leadId) }) }
      );
      expect(readRes.status).toBe(200);
      const readJson = (await readRes.json()) as { lead: { isRead: boolean } };
      expect(readJson.lead.isRead).toBe(true);
    });

    it('performs full CRUD across directions, tariffs, library, reviews, clinics, team, and settings', async () => {
      const cookie = await loginAsAdmin();

      // Dashboard check
      const dashRes = await getDashboard(
        makeJsonReq('http://localhost:3000/api/admin/dashboard', 'GET', undefined, { cookie })
      );
      expect(dashRes.status).toBe(200);
      const dashJson = (await dashRes.json()) as { counts: { directions: number } };
      expect(dashJson.counts.directions).toBeGreaterThanOrEqual(6);

      // 1. Directions CRUD + XSS sanitization + reorder
      const dirCreate = await createDirection(
        makeJsonReq(
          'http://localhost:3000/api/admin/directions',
          'POST',
          {
            slug: 'm2-test-cardiology',
            sortOrder: 99,
            isActive: true,
            name_uz: 'M2 Kardiologiya',
            body_uz: '<h2>Kardiologiya</h2><script>alert(1)</script><p onclick="evil()">Matn</p>',
            docsList_uz: ['Pasport', 'EKG'],
            faqs: [{ question_uz: 'Savol?', answer_uz: 'Javob' }],
          },
          { cookie }
        )
      );
      expect(dirCreate.status).toBe(201);
      const { direction } = (await dirCreate.json()) as {
        direction: { id: number; body_uz: string; docsList_uz: string[] };
      };
      createdDirectionIds.push(direction.id);
      expect(direction.body_uz).not.toContain('<script>');
      expect(direction.body_uz).not.toContain('onclick');
      expect(direction.docsList_uz).toEqual(['Pasport', 'EKG']);

      const dirGet = await getDirectionById(
        makeJsonReq(`http://localhost:3000/api/admin/directions/${direction.id}`, 'GET', undefined, {
          cookie,
        }),
        { params: Promise.resolve({ id: String(direction.id) }) }
      );
      expect(dirGet.status).toBe(200);

      const dirUpdate = await updateDirection(
        makeJsonReq(
          `http://localhost:3000/api/admin/directions/${direction.id}`,
          'PUT',
          {
            slug: 'm2-test-cardiology',
            sortOrder: 98,
            isActive: false,
            name_uz: 'M2 Kardiologiya Yangi',
          },
          { cookie }
        ),
        { params: Promise.resolve({ id: String(direction.id) }) }
      );
      expect(dirUpdate.status).toBe(200);

      const dirReorder = await reorderDirections(
        makeJsonReq(
          'http://localhost:3000/api/admin/directions',
          'PATCH',
          { items: [{ id: direction.id, sortOrder: 77 }] },
          { cookie }
        )
      );
      expect(dirReorder.status).toBe(200);

      const dirDel = await deleteDirection(
        makeJsonReq(
          `http://localhost:3000/api/admin/directions/${direction.id}`,
          'DELETE',
          undefined,
          { cookie }
        ),
        { params: Promise.resolve({ id: String(direction.id) }) }
      );
      expect(dirDel.status).toBe(200);
      createdDirectionIds.pop();

      // 2. Tariffs CRUD
      const tarCreate = await createTariff(
        makeJsonReq(
          'http://localhost:3000/api/admin/tariffs',
          'POST',
          {
            name_uz: 'M2 Test Tarif',
            included_uz: ['Transfer', 'Tarjimon'],
            excluded_uz: ['Aviachipta'],
            isPopular: true,
          },
          { cookie }
        )
      );
      expect(tarCreate.status).toBe(201);
      const { tariff } = (await tarCreate.json()) as { tariff: { id: number } };
      createdTariffIds.push(tariff.id);
      expect(
        (
          await updateTariff(
            makeJsonReq(
              `http://localhost:3000/api/admin/tariffs/${tariff.id}`,
              'PUT',
              { name_uz: 'M2 Test Tarif 2', isPopular: false },
              { cookie }
            ),
            { params: Promise.resolve({ id: String(tariff.id) }) }
          )
        ).status
      ).toBe(200);
      expect(
        (
          await deleteTariff(
            makeJsonReq(`http://localhost:3000/api/admin/tariffs/${tariff.id}`, 'DELETE', undefined, {
              cookie,
            }),
            { params: Promise.resolve({ id: String(tariff.id) }) }
          )
        ).status
      ).toBe(200);
      createdTariffIds.pop();

      // 3. Library CRUD + youtube-nocookie normalization
      const artCreate = await createArticle(
        makeJsonReq(
          'http://localhost:3000/api/admin/library',
          'POST',
          {
            slug: 'm2-test-article',
            category: 'video',
            youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            isPublished: true,
            title_uz: 'M2 Video Maqola',
            body_uz: '<p>Matn</p><script>bad()</script>',
          },
          { cookie }
        )
      );
      expect(artCreate.status).toBe(201);
      const { article } = (await artCreate.json()) as {
        article: { id: number; youtubeUrl: string; publishedAt: string; body_uz: string };
      };
      createdArticleIds.push(article.id);
      expect(article.youtubeUrl).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
      expect(article.publishedAt).toBeTruthy();
      expect(article.body_uz).not.toContain('<script>');
      expect(
        (
          await updateArticle(
            makeJsonReq(
              `http://localhost:3000/api/admin/library/${article.id}`,
              'PUT',
              { slug: 'm2-test-article', title_uz: 'M2 Updated', isPublished: true },
              { cookie }
            ),
            { params: Promise.resolve({ id: String(article.id) }) }
          )
        ).status
      ).toBe(200);
      expect(
        (
          await deleteArticle(
            makeJsonReq(`http://localhost:3000/api/admin/library/${article.id}`, 'DELETE', undefined, {
              cookie,
            }),
            { params: Promise.resolve({ id: String(article.id) }) }
          )
        ).status
      ).toBe(200);
      createdArticleIds.pop();

      // 4. Reviews CRUD (<=4 result images)
      const revCreate = await createReview(
        makeJsonReq(
          'http://localhost:3000/api/admin/reviews',
          'POST',
          {
            patientName: 'Sardor T.',
            isAnonymous: true,
            country: "O'zbekiston",
            rating: 5,
            directionSlug: 'check-up',
            resultImages: ['/images/reviews/review-result-1.webp'],
            reviewText_uz: 'Juda yaxshi xizmat!',
          },
          { cookie }
        )
      );
      expect(revCreate.status).toBe(201);
      const { review } = (await revCreate.json()) as { review: { id: number } };
      createdReviewIds.push(review.id);
      expect(
        (
          await updateReview(
            makeJsonReq(
              `http://localhost:3000/api/admin/reviews/${review.id}`,
              'PUT',
              {
                patientName: 'Sardor T.',
                isAnonymous: false,
                country: "O'zbekiston",
                rating: 4,
                directionSlug: 'check-up',
              },
              { cookie }
            ),
            { params: Promise.resolve({ id: String(review.id) }) }
          )
        ).status
      ).toBe(200);
      expect(
        (
          await deleteReview(
            makeJsonReq(`http://localhost:3000/api/admin/reviews/${review.id}`, 'DELETE', undefined, {
              cookie,
            }),
            { params: Promise.resolve({ id: String(review.id) }) }
          )
        ).status
      ).toBe(200);
      createdReviewIds.pop();

      // 5. Clinics CRUD
      const cliCreate = await createClinic(
        makeJsonReq(
          'http://localhost:3000/api/admin/clinics',
          'POST',
          {
            name: 'M2 Test Clinic',
            directionSlugs: ['check-up', 'oncology'],
            city_uz: 'Seul',
          },
          { cookie }
        )
      );
      expect(cliCreate.status).toBe(201);
      const { clinic } = (await cliCreate.json()) as { clinic: { id: number } };
      createdClinicIds.push(clinic.id);
      expect(
        (
          await updateClinic(
            makeJsonReq(
              `http://localhost:3000/api/admin/clinics/${clinic.id}`,
              'PUT',
              { name: 'M2 Test Clinic 2', directionSlugs: ['check-up'] },
              { cookie }
            ),
            { params: Promise.resolve({ id: String(clinic.id) }) }
          )
        ).status
      ).toBe(200);
      expect(
        (
          await deleteClinic(
            makeJsonReq(`http://localhost:3000/api/admin/clinics/${clinic.id}`, 'DELETE', undefined, {
              cookie,
            }),
            { params: Promise.resolve({ id: String(clinic.id) }) }
          )
        ).status
      ).toBe(200);
      createdClinicIds.pop();

      // 6. Team CRUD
      const teamCreate = await createTeamMember(
        makeJsonReq(
          'http://localhost:3000/api/admin/team',
          'POST',
          { name_uz: 'M2 Test Doctor', position_uz: 'Koordinator' },
          { cookie }
        )
      );
      expect(teamCreate.status).toBe(201);
      const { member } = (await teamCreate.json()) as { member: { id: number } };
      createdTeamIds.push(member.id);
      expect(
        (
          await updateTeamMember(
            makeJsonReq(
              `http://localhost:3000/api/admin/team/${member.id}`,
              'PUT',
              { name_uz: 'M2 Updated Doctor' },
              { cookie }
            ),
            { params: Promise.resolve({ id: String(member.id) }) }
          )
        ).status
      ).toBe(200);
      expect(
        (
          await deleteTeamMember(
            makeJsonReq(`http://localhost:3000/api/admin/team/${member.id}`, 'DELETE', undefined, {
              cookie,
            }),
            { params: Promise.resolve({ id: String(member.id) }) }
          )
        ).status
      ).toBe(200);
      createdTeamIds.pop();

      // 7. Settings GET/PUT round-trip (including partial update, certificate_expiry, team_visible, iframe extraction & mission sanitization)
      originalSettingsSnapshot = await prisma.siteSetting.findMany({
        select: { key: true, value: true },
      });

      const settingsPut = await updateSettings(
        makeJsonReq(
          'http://localhost:3000/api/admin/settings',
          'PUT',
          {
            office_phone: '+82-31-999-0000',
            certificate_expiry: '2030-01-15',
            team_visible: false,
            mission_text_uz: '<p>Yangi missiya</p><script>xss()</script>',
            google_maps_embed:
              '<iframe src="https://maps.google.com/maps?q=Seoul&output=embed"></iframe>',
          },
          { cookie }
        )
      );
      expect(settingsPut.status).toBe(200);
      const settingsGet = await getSettings(
        makeJsonReq('http://localhost:3000/api/admin/settings', 'GET', undefined, { cookie })
      );
      expect(settingsGet.status).toBe(200);
      const settingsJson = (await settingsGet.json()) as {
        settings: {
          office_phone: string;
          certificate_expiry: string;
          team_visible: boolean;
          mission_text_uz: string;
          google_maps_embed: string;
        };
      };
      expect(settingsJson.settings.office_phone).toBe('+82-31-999-0000');
      expect(settingsJson.settings.certificate_expiry).toBe('2030-01-15');
      expect(settingsJson.settings.team_visible).toBe(false);
      expect(settingsJson.settings.mission_text_uz).toBe('<p>Yangi missiya</p>');
      expect(settingsJson.settings.google_maps_embed).toBe(
        'https://maps.google.com/maps?q=Seoul&output=embed'
      );
    });
  });
});
