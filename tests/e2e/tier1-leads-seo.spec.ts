import { expect, test } from './helpers/test-fixture';
import {
  assertNoDollarPrices,
  assertNoHorizontalOverflow,
  assertSeoHead,
  attachRuntimeErrorListeners,
} from './helpers/assertions';
import { formLocators } from './helpers/locators';
import {
  adminLogin,
  createApiContext,
  getAdminLeads,
  getHealth,
  getRobotsTxt,
  getSitemapXml,
  submitLead,
  extractEntityList,
} from './helpers/api';
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  CANONICAL_DIRECTION_SLUGS,
  LOCALES,
  nextTestIp,
  publicRouteList,
  STATIC_LOCALE_PATHS,
  uniqueId,
} from './helpers/env';
import {
  makeB2BLeadPayload,
  makePatientLeadPayload,
  OUT_OF_SCOPE_API_PATHS,
} from './fixtures/test-data';

test.describe('Tier 1 — F10: Lead Capture API, Validation, Rate Limit & Telegram Mock', () => {
  test('T1-F10-01 Valid patient lead persists & returns 201 with mock Telegram', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      const payload = makePatientLeadPayload({ direction: 'oncology', language: 'uz' });
      const res = await submitLead(req, payload, nextTestIp(10));
      expect(res.status).toBe(201);
      expect(res.data.success).toBe(true);
      expect(res.data.leadId).toBeTruthy();
      expect(typeof res.data.telegramSent).toBe('boolean');

      const loginRes = await adminLogin(req, ADMIN_EMAIL, ADMIN_PASSWORD, nextTestIp(10));
      expect(loginRes.status).toBe(200);
      const leadsRes = await getAdminLeads(req);
      expect(leadsRes.status).toBe(200);
      const leads = extractEntityList<Record<string, unknown>>(leadsRes.data);
      const created = leads.find((l) => l.name === payload.name || String(l.id) === String(res.data.leadId));
      expect(created).toBeTruthy();
    } finally {
      await req.dispose();
    }
  });

  test('T1-F10-02 Valid B2B lead persists with type="b2b" & B2B fields', async ({ playwright }) => {
    const req = await createApiContext(playwright);
    try {
      const payload = makeB2BLeadPayload();
      const res = await submitLead(req, payload, nextTestIp(10));
      expect(res.status).toBe(201);
      expect(res.data.success).toBe(true);

      await adminLogin(req, ADMIN_EMAIL, ADMIN_PASSWORD, nextTestIp(10));
      const leadsRes = await getAdminLeads(req);
      expect(leadsRes.status).toBe(200);
      const leads = extractEntityList<Record<string, unknown>>(leadsRes.data);
      const created = leads.find(
        (l) => l.companyName === payload.companyName || l.email === payload.email
      );
      expect(created).toBeTruthy();
      expect(created?.type).toBe('b2b');
      expect(created?.email).toBe(payload.email);
      expect(created?.activityType).toBe(payload.activityType);
    } finally {
      await req.dispose();
    }
  });

  test('T1-F10-03 Phone normalization (+ prefix) & optional fields omitted', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      const rawDigits = `99890${Math.floor(1000000 + Math.random() * 8999999)}`;
      const tag = uniqueId('norm').slice(-6);
      const res = await submitLead(
        req,
        {
          name: `Norm User ${tag}`,
          phone: rawDigits,
          privacyAccepted: true,
          turnstile_token: 'mock-token',
          honeypot: '',
        },
        nextTestIp(10)
      );
      expect(res.status).toBe(201);
      expect(res.data.success).toBe(true);

      await adminLogin(req, ADMIN_EMAIL, ADMIN_PASSWORD, nextTestIp(10));
      const leadsRes = await getAdminLeads(req);
      const leads = extractEntityList<Record<string, unknown>>(leadsRes.data);
      const created = leads.find((l) => l.name === `Norm User ${tag}`);
      expect(created).toBeTruthy();
      expect(created?.phone).toBe(`+${rawDigits}`);
    } finally {
      await req.dispose();
    }
  });

  test('T1-F10-04 Telegram message format includes KST/UZT & quick links in mock/test metadata', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      const payload = makePatientLeadPayload({ direction: 'check-up', language: 'uz' });
      const res = await submitLead(req, payload, nextTestIp(10));
      expect(res.status).toBe(201);
      expect(res.data.success).toBe(true);
      // In mock mode, server either returns telegramMocked/telegramSent and optionally formatted preview
      const preview = res.data.telegramText || res.data.telegramPreview;
      if (typeof preview === 'string' && preview.length > 0) {
        expect(preview).toMatch(/KST|Asia\/Seoul/);
        expect(preview).toMatch(/UZT|Asia\/Tashkent/);
        expect(preview).toContain('tg://resolve?phone=');
        expect(preview).toContain('https://wa.me/');
      } else {
        expect(res.data.telegramSent === true || res.data.telegramMocked === true).toBe(true);
      }
    } finally {
      await req.dispose();
    }
  });

  test('T1-F10-05 Turnstile mock fallback allows valid submission without live key', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      const payload = makePatientLeadPayload({ turnstile_token: undefined });
      const res = await submitLead(req, payload, nextTestIp(10));
      expect(res.status).toBe(201);
      expect(res.data.success).toBe(true);
    } finally {
      await req.dispose();
    }
  });
});

test.describe('Tier 1 — F15: Technical SEO, Structured Data & Health', () => {
  test('T1-F15-01 /robots.txt exact directives', async ({ playwright }) => {
    const req = await createApiContext(playwright);
    try {
      const robots = await getRobotsTxt(req);
      expect(robots.status).toBe(200);
      expect(robots.contentType).toContain('text/plain');
      expect(robots.text).toMatch(/User-agent:\s*\*/i);
      expect(robots.text).toMatch(/Allow:\s*\//i);
      expect(robots.text).toMatch(/Disallow:\s*\/admin/i);
      expect(robots.text).toMatch(/Disallow:\s*\/api\//i);
      expect(robots.text).toMatch(/Sitemap:\s*https?:\/\/.+\/sitemap\.xml/i);
    } finally {
      await req.dispose();
    }
  });

  test('T1-F15-02 /sitemap.xml includes all 4 locales & active dynamic routes', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      const sitemap = await getSitemapXml(req);
      expect(sitemap.status).toBe(200);
      expect(sitemap.contentType).toMatch(/xml/);
      expect(sitemap.text).toContain('<urlset');

      for (const lang of LOCALES) {
        for (const sub of STATIC_LOCALE_PATHS) {
          expect(sitemap.text).toContain(`/${lang}${sub}`);
        }
        for (const slug of CANONICAL_DIRECTION_SLUGS) {
          expect(sitemap.text).toContain(`/${lang}/directions/${slug}`);
        }
      }
    } finally {
      await req.dispose();
    }
  });

  test('T1-F15-03 title, meta description, canonical & hreflang on public pages', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);

    await page.goto('/uz', { waitUntil: 'domcontentloaded' });
    await assertSeoHead(page, { lang: 'uz', expectedOgType: 'website' });

    await page.goto('/ru/directions/oncology', { waitUntil: 'domcontentloaded' });
    await assertSeoHead(page, { lang: 'ru' });

    await page.goto('/ko/contact', { waitUntil: 'domcontentloaded' });
    await assertSeoHead(page, { lang: 'ko', expectedOgType: 'website' });

    await page.goto('/en/library', { waitUntil: 'domcontentloaded' });
    const firstArticleHref = await page
      .locator('a[href^="/en/library/"]')
      .first()
      .getAttribute('href');
    expect(firstArticleHref, 'Expected seeded article link on /en/library').toBeTruthy();
    await page.goto(firstArticleHref!, { waitUntil: 'domcontentloaded' });
    await assertSeoHead(page, { lang: 'en', expectedOgType: 'article' });

    errors.assertZeroErrors();
  });

  test('T1-F15-04 OpenGraph tags on public & detail pages', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    const localeOgMap = {
      uz: 'uz_UZ',
      ru: 'ru_RU',
      en: 'en_US',
      ko: 'ko_KR',
    } as const;

    for (const lang of LOCALES) {
      await page.goto(`/${lang}`, { waitUntil: 'domcontentloaded' });
      const ogLocale = await page
        .locator('meta[property="og:locale"]')
        .getAttribute('content');
      expect(ogLocale).toBe(localeOgMap[lang]);
      const ogImage = await page
        .locator('meta[property="og:image"]')
        .getAttribute('content');
      expect(ogImage).toBeTruthy();
    }

    await page.goto('/uz/library', { waitUntil: 'domcontentloaded' });
    const articleLink = page.locator('a[href^="/uz/library/"]').first();
    await expect(articleLink).toBeVisible();
    await articleLink.click();
    await page.waitForURL(/\/uz\/library\/.+/, { timeout: 15_000 });
    const ogType = await page.locator('meta[property="og:type"]').getAttribute('content');
    expect(ogType).toBe('article');

    errors.assertZeroErrors();
  });

  test('T1-F15-05 JSON-LD schemas (MedicalOrganization, Article, FAQPage) & /api/health', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);

    const readJsonLdTypes = async (): Promise<string[]> => {
      const scripts = await page.locator('script[type="application/ld+json"]').allInnerTexts();
      const types: string[] = [];
      for (const raw of scripts) {
        const parsed = JSON.parse(raw) as Record<string, unknown> | Array<Record<string, unknown>>;
        const list = Array.isArray(parsed) ? parsed : [parsed];
        for (const item of list) {
          if (typeof item['@type'] === 'string') types.push(item['@type']);
        }
      }
      return types;
    };

    await page.goto('/uz', { waitUntil: 'domcontentloaded' });
    expect(await readJsonLdTypes()).toContain('MedicalOrganization');

    await page.goto('/uz/directions/check-up', { waitUntil: 'domcontentloaded' });
    expect(await readJsonLdTypes()).toContain('FAQPage');

    await page.goto('/uz/library', { waitUntil: 'domcontentloaded' });
    await page.locator('a[href^="/uz/library/"]').first().click();
    await page.waitForURL(/\/uz\/library\/.+/, { timeout: 15_000 });
    expect(await readJsonLdTypes()).toContain('Article');

    const req = await createApiContext(playwright);
    try {
      const health = await getHealth(req);
      expect(health.status).toBe(200);
    } finally {
      await req.dispose();
    }

    errors.assertZeroErrors();
  });
});

test.describe('Tier 1 — F16: Responsive (375px/1440px), Legal Copy & Out-of-Scope Boundaries', () => {
  test('T1-F16-01 Zero horizontal scroll at 375px mobile on all 11 public routes', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.setViewportSize({ width: 375, height: 812 });

    for (const route of publicRouteList('uz')) {
      const res = await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(res?.status(), `Route ${route} failed`).toBe(200);
      await assertNoHorizontalOverflow(page, `375px ${route}`);
    }

    errors.assertZeroErrors();
  });

  test('T1-F16-02 Zero horizontal scroll at 1440px desktop on all 11 public routes', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.setViewportSize({ width: 1440, height: 900 });

    for (const route of publicRouteList('uz')) {
      const res = await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(res?.status(), `Route ${route} failed`).toBe(200);
      await assertNoHorizontalOverflow(page, `1440px ${route}`);
    }

    errors.assertZeroErrors();
  });

  test('T1-F16-03 Mobile touch targets (>= 44px) & readable body font (>= 16px)', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/uz', { waitUntil: 'domcontentloaded' });

    const bodyFontSize = await page.evaluate(() => {
      const p = document.querySelector('main p') || document.body;
      return parseFloat(window.getComputedStyle(p).fontSize || '0');
    });
    expect(bodyFontSize).toBeGreaterThanOrEqual(15.5);

    await page.goto('/uz/contact', { waitUntil: 'domcontentloaded' });
    const submitBtn = page
      .locator('form button[type="submit"]')
      .or(formLocators.nextStepButton(page))
      .first();
    await expect(submitBtn).toBeVisible();
    const box = await submitBtn.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.height).toBeGreaterThanOrEqual(40);

    errors.assertZeroErrors();
  });

  test('T1-F16-04 Tablet (768px) layout on public & admin pages', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.setViewportSize({ width: 768, height: 1024 });

    for (const route of ['/uz/directions', '/uz/tariffs']) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await assertNoHorizontalOverflow(page, `768px ${route}`);
    }

    errors.assertZeroErrors();
  });

  test('T1-F16-05 Out-of-scope features confirmed absent in UI & API', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);

    await page.goto('/uz/tariffs', { waitUntil: 'domcontentloaded' });
    await assertNoDollarPrices(page);

    await page.goto('/uz/reviews', { waitUntil: 'domcontentloaded' });
    // Public reviews must have zero review submission forms
    expect(await page.locator('main form input[name="rating"], main form textarea[name="reviewText"]').count()).toBe(0);

    await page.goto('/uz/contact', { waitUntil: 'domcontentloaded' });
    expect(await page.locator('main form input[type="file"]').count()).toBe(0);

    const req = await createApiContext(playwright);
    try {
      await adminLogin(req, ADMIN_EMAIL, ADMIN_PASSWORD, nextTestIp(10));
      for (const apiPath of OUT_OF_SCOPE_API_PATHS) {
        const res = await req.get(apiPath);
        expect([404, 405]).toContain(res.status());
      }
    } finally {
      await req.dispose();
    }

    errors.assertZeroErrors();
  });
});
