import { expect, Page, test } from './helpers/test-fixture';
import {
  assertNoDollarPrices,
  assertNoHorizontalOverflow,
  assertNoYoutubeStandardEmbeds,
  assertSeoHead,
  attachRuntimeErrorListeners,
} from './helpers/assertions';
import {
  adminLogin,
  cleanupEntity,
  createApiContext,
  createEntity,
  extractEntityId,
  extractEntityList,
  getAdminDashboard,
  getAdminLeads,
  getSitemapXml,
  submitLead,
  uploadFile,
} from './helpers/api';
import { loginViaAPI, loginViaUI } from './helpers/auth';
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  BASE_URL,
  LOCALES,
  nextTestIp,
  publicRouteList,
  uniqueId,
  uniquePhone,
} from './helpers/env';
import { adminLocators, formLocators, layoutLocators } from './helpers/locators';
import { createValidPngBuffer } from './fixtures/media';
import {
  makeArticleFixture,
  makeClinicFixture,
  makePatientLeadPayload,
  makeReviewFixture,
  OUT_OF_SCOPE_API_PATHS,
  OUT_OF_SCOPE_PUBLIC_PATHS,
  XSS_PAYLOADS,
} from './fixtures/test-data';

async function submitUiLeadForm(
  page: Page,
  scope: ReturnType<Page['locator']>,
  opts: {
    name: string;
    phone: string;
    country?: string;
    direction?: string;
    message?: string;
  }
) {
  await formLocators.nameInput(scope).fill(opts.name);
  const country = formLocators.countryField(scope);
  if ((await country.count()) > 0 && (await country.isVisible())) {
    const tag = await country.evaluate((el) => el.tagName.toLowerCase());
    if (tag === 'select') await country.selectOption({ index: 1 });
    else if (opts.country) await country.fill(opts.country);
  }
  await formLocators.phoneInput(scope).fill(opts.phone);
  const nextBtn = formLocators.nextStepButton(scope);
  if ((await nextBtn.count()) > 0 && (await nextBtn.isVisible())) {
    await nextBtn.click();
  }
  const dir = formLocators.directionField(scope);
  if ((await dir.count()) > 0 && (await dir.isVisible()) && opts.direction) {
    const tag = await dir.evaluate((el) => el.tagName.toLowerCase());
    if (tag === 'select') await dir.selectOption(opts.direction);
  }
  const msg = formLocators.messageTextarea(scope);
  if ((await msg.count()) > 0 && (await msg.isVisible()) && opts.message) {
    await msg.fill(opts.message);
  }
  const privacy = formLocators.privacyCheckbox(scope);
  if ((await privacy.count()) > 0 && !(await privacy.isChecked())) {
    await privacy.check();
  }
  const [res] = await Promise.all([
    page.waitForResponse(
      (r) => r.url().includes('/api/leads') && r.request().method() === 'POST',
      { timeout: 15_000 }
    ),
    formLocators.submitButton(scope).click(),
  ]);
  expect(res.status()).toBe(201);
}

test.describe('Tier 4 — Real-World End-User & Admin Scenarios (10 scenarios)', () => {
  test('T4-01 Uzbek Patient Exploring Oncology & Booking Consultation -> Admin Leads Read', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const patientName = `T401 Oncology ${uniqueId('t41').slice(-4)}`;

    await page.goto('/uz', { waitUntil: 'domcontentloaded' });
    await page.locator('a[href*="/uz/directions/oncology"]').first().click();
    await page.waitForURL(/\/uz\/directions\/oncology/, { timeout: 15_000 });
    await expect(page.locator('h1').first()).toBeVisible();

    const faq = page.locator('main button[aria-expanded], main details summary').first();
    await expect(faq).toBeVisible();
    await faq.click();

    await submitUiLeadForm(page, page.locator('main form').first(), {
      name: patientName,
      phone: uniquePhone(),
      country: "O'zbekiston",
      direction: 'oncology',
      message: 'Oncology consultation scenario T4-01',
    });

    await loginViaUI(page);
    await page.goto('/admin/leads', { waitUntil: 'domcontentloaded' });
    const row = page.locator('tr', { hasText: patientName }).first();
    await expect(row).toBeVisible();
    await row.click();

    const req = await createApiContext(playwright);
    try {
      await loginViaAPI(req);
      const list = extractEntityList<Record<string, unknown>>((await getAdminLeads(req)).data);
      const found = list.find((l) => l.name === patientName);
      expect(found?.language).toBe('uz');
      expect(found?.direction).toBe('oncology');
      expect(found?.isRead).toBe(true);
    } finally {
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T4-02 Russian Patient Comparing Tariffs & Requesting Price via Modal -> Admin Read', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const patientName = `T402 Russian ${uniqueId('t42').slice(-4)}`;

    await page.goto('/ru', { waitUntil: 'domcontentloaded' });
    await page.locator('header a[href*="/ru/tariffs"]').first().click();
    await page.waitForURL(/\/ru\/tariffs/, { timeout: 15_000 });
    await assertNoDollarPrices(page, 'main');

    await page
      .locator('main button')
      .filter({ hasText: /Рассчитать|Выбрать/i })
      .first()
      .click();
    const modal = layoutLocators.leadModal(page);
    await expect(modal).toBeVisible();
    await submitUiLeadForm(page, modal, {
      name: patientName,
      phone: uniquePhone(),
      country: 'Rossiya',
      message: 'Tariff inquiry T4-02',
    });

    const req = await createApiContext(playwright);
    try {
      await loginViaAPI(req);
      const list = extractEntityList<Record<string, unknown>>((await getAdminLeads(req)).data);
      const found = list.find((l) => l.name === patientName);
      expect(found).toBeTruthy();
      expect(found?.language).toBe('ru');
    } finally {
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T4-03 International B2B Clinic Partnership Application (/en/partners -> Admin Leads)', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const tag = uniqueId('t43').slice(-5);

    await page.goto('/en', { waitUntil: 'domcontentloaded' });
    await page.locator('footer a[href*="/en/partners"]').first().click();
    await page.waitForURL(/\/en\/partners/, { timeout: 15_000 });

    const form = page.locator('main form').first();
    await formLocators.companyInput(form).fill(`T403 Global Med ${tag}`);
    await formLocators.nameInput(form).fill(`T403 Director ${tag}`);
    await formLocators.emailInput(form).fill(`dir-${tag}@globalmed.example.com`);
    await formLocators.phoneInput(form).fill(uniquePhone());
    const country = formLocators.countryField(form);
    if ((await country.count()) > 0) {
      const t = await country.evaluate((el) => el.tagName.toLowerCase());
      if (t === 'select') await country.selectOption({ index: 1 });
      else await country.fill('Uzbekistan');
    }
    const act = formLocators.activityTypeField(form);
    if ((await act.count()) > 0) {
      const t = await act.evaluate((el) => el.tagName.toLowerCase());
      if (t === 'select') await act.selectOption({ index: 1 });
      else await act.fill('Clinic');
    }
    await formLocators.messageTextarea(form).fill(`B2B cooperation ${tag}`);
    await formLocators.privacyCheckbox(form).check();

    const [res] = await Promise.all([
      page.waitForResponse(
        (r) => r.url().includes('/api/leads') && r.request().method() === 'POST',
        { timeout: 15_000 }
      ),
      formLocators.submitButton(form).click(),
    ]);
    expect(res.status()).toBe(201);

    const req = await createApiContext(playwright);
    try {
      await loginViaAPI(req);
      const list = extractEntityList<Record<string, unknown>>((await getAdminLeads(req)).data);
      const found = list.find((l) => l.companyName === `T403 Global Med ${tag}`);
      expect(found?.type).toBe('b2b');
    } finally {
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T4-04 Patient Verifies Trustworthiness (MOHW License/Lightbox), Reviews & Korea Contact', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);

    await page.goto('/uz/about', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('main')).toContainText(/보건복지부|Ministry of Health|Sog['‘’]?liq/i);
    const certBtn = page.locator('main button:has(img)').first();
    await expect(certBtn).toBeVisible();
    await certBtn.click();
    const dialog = page.locator('[role="dialog"]').first();
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    await page.goto('/uz/reviews', { waitUntil: 'domcontentloaded' });
    expect(
      await page.locator('main form input[name="rating"]').count()
    ).toBe(0);

    await page.goto('/uz/contact', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('main')).toContainText('KST');
    await submitUiLeadForm(page, page.locator('main form').first(), {
      name: `T404 Contact ${uniqueId('t44').slice(-4)}`,
      phone: uniquePhone(),
      message: 'A'.repeat(800),
    });
    await expect(page.locator('main').getByText(/qabul qilindi|rahmat/i).first()).toBeVisible();
    errors.assertZeroErrors();
  });

  test('T4-05 Korean Partner Browses Library Video & Switches Language with Persistence', async ({
    page,
    context,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/ko/library?category=video', { waitUntil: 'domcontentloaded' });
    const firstVideo = page.locator('main a[href^="/ko/library/"]').first();
    await expect(firstVideo).toBeVisible();
    await firstVideo.click();
    await page.waitForURL(/\/ko\/library\/.+/, { timeout: 15_000 });
    await assertNoYoutubeStandardEmbeds(page);
    await expect(
      page.locator('iframe[src*="youtube-nocookie.com/embed"]').first()
    ).toBeVisible();
    await Promise.all([
      page.waitForURL(/\/en\/library\/.+/, { timeout: 15_000 }),
      layoutLocators.languageSwitcherLink(page, 'en').click(),
    ]);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    const cookies = await context.cookies();
    expect(cookies.find((c) => c.name === 'NEXT_LOCALE')?.value).toBe('en');
    errors.assertZeroErrors();
  });

  test('T4-06 Admin Content Publishing Lifecycle (WebP Upload + Article + Clinic + Review + Sitemap)', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const tag = uniqueId('t46');
    let articleId: number | string | undefined;
    let clinicId: number | string | undefined;
    let reviewId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const up = await uploadFile(req, 't46.png', 'image/png', createValidPngBuffer(800, 450));
      expect([200, 201]).toContain(up.status);
      const webpUrl = String(
        up.data.url || (up.data.data as Record<string, unknown> | undefined)?.url || '/images/og-default.png'
      );

      const art = await createEntity(
        req,
        'library',
        makeArticleFixture(tag, {}, { coverImage: webpUrl, isPublished: true })
      );
      expect([200, 201]).toContain(art.status);
      articleId = extractEntityId(art.data);
      expect(articleId).toBeTruthy();

      const cln = await createEntity(
        req,
        'clinics',
        makeClinicFixture(tag, { logo: webpUrl, directionSlugs: JSON.stringify(['orthopedics']) })
      );
      expect([200, 201]).toContain(cln.status);
      clinicId = extractEntityId(cln.data);
      expect(clinicId).toBeTruthy();

      const rev = await createEntity(
        req,
        'reviews',
        makeReviewFixture(tag, { isAnonymous: true, isPublished: true })
      );
      expect([200, 201]).toContain(rev.status);
      reviewId = extractEntityId(rev.data);
      expect(reviewId).toBeTruthy();

      await page.goto(`/uz/library/${tag}`, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('h1').first()).toContainText(tag);

      await page.goto('/uz/directions/orthopedics', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main').getByText(`E2E Seoul Hospital ${tag}`).first()).toBeVisible();

      await page.goto('/uz/reviews', { waitUntil: 'domcontentloaded' });
      expect(await page.locator('main').innerText()).toContain(tag);

      expect((await getSitemapXml(req)).text).toContain(tag);
    } finally {
      await cleanupEntity(req, 'library', articleId);
      await cleanupEntity(req, 'clinics', clinicId);
      await cleanupEntity(req, 'reviews', reviewId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T4-07 Admin Security & Brute-Force Defense Walkthrough (clean walkthrough BEFORE synthetic lockout)', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    try {
      // 1. Unauthenticated API checks -> 401
      expect((await req.get('/api/admin/leads')).status()).toBe(401);
      expect(
        (await uploadFile(req, 'x.png', 'image/png', createValidPngBuffer(20, 20))).status
      ).toBe(401);

      // 2. Valid admin login -> read-only leads check -> logout BEFORE brute-force probe
      await loginViaUI(page, ADMIN_EMAIL, ADMIN_PASSWORD);
      await page.goto('/admin/leads', { waitUntil: 'domcontentloaded' });
      expect(
        await page
          .locator('main button, main a')
          .filter({ hasText: /Eksport|Export CSV|Excel|O['‘’]?chirish|Delete/i })
          .count()
      ).toBe(0);
      await adminLocators.logoutButton(page).click();
      await page.waitForURL(/\/admin\/login/, { timeout: 15_000 });
      await page.goto('/admin', { waitUntil: 'domcontentloaded' });
      expect(page.url()).toContain('/admin/login');

      // 3. Brute-force 5-fail lockout on dedicated synthetic email + dedicated IP (never locks seeded admin)
      const synthIp = nextTestIp(199);
      const synthEmail = `t407-synth-${uniqueId('bf')}@kmb.kr`;
      for (let i = 0; i < 5; i++) {
        const fail = await adminLogin(req, synthEmail, 'BadPassword!123', synthIp);
        expect([401, 429]).toContain(fail.status);
      }
      const locked = await adminLogin(req, synthEmail, ADMIN_PASSWORD, synthIp);
      expect(locked.status).toBe(429);

      // Seeded admin remains completely usable from clean IP
      const cleanDash = await createApiContext(playwright);
      try {
        expect((await adminLogin(cleanDash, ADMIN_EMAIL, ADMIN_PASSWORD, nextTestIp(10))).status).toBe(
          200
        );
        expect((await getAdminDashboard(cleanDash)).status).toBe(200);
      } finally {
        await cleanDash.dispose();
      }
    } finally {
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T4-08 Mobile Patient Full Funnel on 375px Smartphone (zero overflow + modal submit)', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.setViewportSize({ width: 375, height: 812 });

    for (const route of ['/uz', '/uz/directions', '/uz/tariffs', '/uz/contact', '/uz/privacy']) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await assertNoHorizontalOverflow(page, `375px T4-08 ${route}`);
    }

    await page.goto('/uz', { waitUntil: 'domcontentloaded' });
    await layoutLocators.floatingWidgetToggle(page).click();
    await layoutLocators.floatingWidgetToggle(page).click();

    await layoutLocators.headerCta(page).click();
    const modal = layoutLocators.leadModal(page);
    await expect(modal).toBeVisible();
    await submitUiLeadForm(page, modal, {
      name: `T408 Mobile ${uniqueId('m').slice(-4)}`,
      phone: uniquePhone(),
      country: "O'zbekiston",
      direction: 'check-up',
      message: 'Mobile 375px funnel test',
    });

    errors.assertZeroErrors();
  });

  test('T4-09 Multi-Language Partial Translation Resilience Audit (uz fallback + SEO across 4 locales)', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const slug = uniqueId('t49-fb');
    let articleId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const fixture = makeArticleFixture(slug, { partialUzOnly: true });
      const created = await createEntity(req, 'library', fixture);
      expect([200, 201]).toContain(created.status);
      articleId = extractEntityId(created.data);
      expect(articleId).toBeTruthy();

      for (const lang of LOCALES) {
        const res = await page.goto(`/${lang}/library/${slug}`, { waitUntil: 'domcontentloaded' });
        expect(res?.status()).toBe(200);
        await expect(page.locator('h1').first()).toContainText(fixture.title_uz);
        await assertSeoHead(page, { lang, expectedOgType: 'article' });
      }
    } finally {
      await cleanupEntity(req, 'library', articleId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T4-10 Spammer & Abuse Defense Walkthrough (Honeypot + XSS + Rate Limit + Out-of-Scope)', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    const spamIp = nextTestIp(201);
    try {
      // 1. Honeypot
      const botLead = makePatientLeadPayload({
        name: `Spammer ${uniqueId('sp').slice(-4)}`,
        honeypot: 'http://evil-spam.example',
      });
      const honeypotRes = await submitLead(req, botLead, nextTestIp(10));
      expect([400, 422, 200]).toContain(honeypotRes.status);

      // 2. Rate-limit burst (3 ok -> 4th 429) on isolated IP
      for (let i = 1; i <= 3; i++) {
        const r = await submitLead(
          req,
          makePatientLeadPayload({
            message: i === 1 ? XSS_PAYLOADS.leadMessage : `Burst ${i}`,
          }),
          spamIp
        );
        expect(r.status).toBe(201);
      }
      const blocked = await submitLead(req, makePatientLeadPayload(), spamIp);
      expect(blocked.status).toBe(429);

      // 3. Out-of-scope routes
      for (const p of [...OUT_OF_SCOPE_PUBLIC_PATHS.slice(0, 3), ...OUT_OF_SCOPE_API_PATHS]) {
        const res = await req.get(p);
        expect([404, 405]).toContain(res.status());
      }

      // Confirm honeypot lead was NOT persisted
      await loginViaAPI(req);
      const leads = extractEntityList<Record<string, unknown>>((await getAdminLeads(req)).data);
      expect(leads.some((l) => l.name === botLead.name)).toBe(false);
    } finally {
      await req.dispose();
    }
  });
});
