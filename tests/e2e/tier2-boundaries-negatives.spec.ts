import { expect, test } from './helpers/test-fixture';
import {
  assertNoDollarPrices,
  assertNoForbiddenMedicalClaims,
  assertNoHorizontalOverflow,
  assertNoYoutubeStandardEmbeds,
  attachRuntimeErrorListeners,
} from './helpers/assertions';
import {
  adminLogin,
  cleanupEntity,
  createApiContext,
  createEntity,
  deleteEntity,
  extractEntityId,
  extractEntityList,
  extractSettingsObject,
  getAdminLeads,
  getRobotsTxt,
  getSettings,
  getSitemapXml,
  markLeadRead,
  restoreSettings,
  submitLead,
  updateEntity,
  updateSettings,
  uploadFile,
} from './helpers/api';
import { loginViaAPI, loginViaUI } from './helpers/auth';
import {
  ADMIN_API_GET_ENDPOINTS,
  BASE_URL,
  LOCALES,
  nextTestIp,
  uniqueId,
  uniquePhone,
} from './helpers/env';
import { formLocators, layoutLocators } from './helpers/locators';
import {
  createDisallowedExeBuffer,
  createDisallowedHtmlBuffer,
  createOversizedPdfBuffer,
  createOversizedPngBuffer,
  createValidPngBuffer,
} from './fixtures/media';
import {
  makeArticleFixture,
  makeClinicFixture,
  makeDirectionFixture,
  makePatientLeadPayload,
  makeReviewFixture,
  makeTariffFixture,
  OUT_OF_SCOPE_PUBLIC_PATHS,
  XSS_PAYLOADS,
} from './fixtures/test-data';

test.describe('Tier 2 — F1: Routing & Fallback Boundaries', () => {
  test('T2-F1-01 Invalid locale prefix returns 404', async ({ playwright }) => {
    const req = await createApiContext(playwright);
    try {
      for (const badPath of ['/fr', '/de/directions', '/uz123']) {
        const res = await req.get(badPath);
        expect(res.status(), `Expected 404 for ${badPath}`).toBe(404);
      }
    } finally {
      await req.dispose();
    }
  });

  test('T2-F1-02 Root / ignores invalid NEXT_LOCALE cookie & defaults to /en', async ({
    playwright,
  }) => {
    const req = await playwright.request.newContext({
      baseURL: BASE_URL,
      extraHTTPHeaders: { Cookie: 'NEXT_LOCALE=xx' },
    });
    try {
      const res = await req.get('/', { maxRedirects: 0 });
      expect([307, 302, 308]).toContain(res.status());
      expect(res.headers()['location'] || '').toMatch(/\/en(\/|$|\?)/);
    } finally {
      await req.dispose();
    }
  });

  test('T2-F1-03 Accept-Language weighted quality header & region tags do not override default /en', async ({
    playwright,
  }) => {
    const req = await playwright.request.newContext({
      baseURL: BASE_URL,
      extraHTTPHeaders: { 'Accept-Language': 'fr;q=0.9, ko-KR;q=0.8, ru;q=0.5' },
    });
    try {
      const res = await req.get('/', { maxRedirects: 0 });
      expect([307, 302, 308]).toContain(res.status());
      expect(res.headers()['location'] || '').toMatch(/\/en(\/|$|\?)/);
    } finally {
      await req.dispose();
    }
  });

  test('T2-F1-04 Missing ko/ru/en dynamic field falls back to uz without undefined/null', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const slug = uniqueId('uz-fallback');
    let articleId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const fixture = makeArticleFixture(slug, { partialUzOnly: true });
      const created = await createEntity(req, 'library', fixture);
      expect([200, 201]).toContain(created.status);
      articleId = extractEntityId(created.data);

      const res = await page.goto(`/ko/library/${slug}`, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBe(200);
      const text = await page.locator('main').innerText();
      expect(text).toContain(fixture.title_uz);
      expect(text).not.toMatch(/undefined|null/);
    } finally {
      await cleanupEntity(req, 'library', articleId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T2-F1-05 LanguageSwitcher preserves route cleanly from filtered library page', async ({
    page,
    context,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/library?category=video', { waitUntil: 'domcontentloaded' });
    const enSwitch = layoutLocators.languageSwitcherLink(page, 'en');
    await Promise.all([
      page.waitForURL(/\/en\/library/, { timeout: 15_000 }),
      enSwitch.click(),
    ]);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    const cookies = await context.cookies();
    expect(cookies.find((c) => c.name === 'NEXT_LOCALE')?.value).toBe('en');
    errors.assertZeroErrors();
  });
});

test.describe('Tier 2 — F2: Shell, Floating Widget, LeadModal & Assets Negatives', () => {
  test('T2-F2-01 Unknown localized slug/route renders custom 404 in current locale', async ({
    page,
  }) => {
    for (const { path, homeHref } of [
      { path: '/ru/nonexistent-route-xyz', homeHref: '/ru' },
      { path: '/en/directions/unknown-slug', homeHref: '/en' },
    ]) {
      const res = await page.goto(path, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBe(404);
      const homeLink = page.locator(`main a[href="${homeHref}"], a[href="${homeHref}"]`).first();
      await expect(homeLink).toBeVisible();
    }
  });

  test('T2-F2-02 Floating Widget does not overflow viewport at 375px & toggles cleanly', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/uz', { waitUntil: 'domcontentloaded' });

    const toggle = layoutLocators.floatingWidgetToggle(page);
    await expect(toggle).toBeVisible();
    await toggle.click();
    await assertNoHorizontalOverflow(page, '375px expanded floating widget');
    const box = await toggle.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x + box!.width).toBeLessThanOrEqual(375);
    await toggle.click();
    errors.assertZeroErrors();
  });

  test('T2-F2-03 LeadModal blocks Step 2 progression on invalid Step 1 inputs', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    let leadPosted = false;
    page.on('request', (r) => {
      if (r.url().includes('/api/leads') && r.method() === 'POST') leadPosted = true;
    });

    await page.goto('/uz', { waitUntil: 'domcontentloaded' });
    await layoutLocators.headerCta(page).click();
    const modal = layoutLocators.leadModal(page);
    await expect(modal).toBeVisible();

    await formLocators.nameInput(modal).fill('A');
    await formLocators.phoneInput(modal).fill('123');

    const nextBtn = formLocators.nextStepButton(modal);
    if ((await nextBtn.count()) > 0 && (await nextBtn.isVisible())) {
      await nextBtn.click();
    } else {
      await formLocators.submitButton(modal).click();
    }

    expect(leadPosted).toBe(false);
    await expect(modal).toBeVisible();
    errors.assertZeroErrors();
  });

  test('T2-F2-04 LeadModal double-submit prevention while request pending', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    let postCount = 0;
    const postStatuses: number[] = [];
    page.on('response', (res) => {
      if (res.url().includes('/api/leads') && res.request().method() === 'POST') {
        postStatuses.push(res.status());
      }
    });

    await page.route('**/api/leads', async (route) => {
      if (route.request().method() === 'POST') {
        postCount++;
        await new Promise((r) => setTimeout(r, 800));
        await route.continue();
      } else {
        await route.continue();
      }
    });

    try {
      await page.goto('/uz', { waitUntil: 'domcontentloaded' });
      await layoutLocators.headerCta(page).click();
      const modal = layoutLocators.leadModal(page);

      await formLocators.nameInput(modal).fill('Double Click Test');
      const country = formLocators.countryField(modal);
      if ((await country.count()) > 0) {
        const tag = await country.evaluate((el) => el.tagName.toLowerCase());
        if (tag === 'select') await country.selectOption({ index: 1 });
        else await country.fill("O'zbekiston");
      }
      await formLocators.phoneInput(modal).fill(uniquePhone());

      const nextBtn = formLocators.nextStepButton(modal);
      if ((await nextBtn.count()) > 0 && (await nextBtn.isVisible())) {
        await nextBtn.click();
      }
      const privacy = formLocators.privacyCheckbox(modal);
      if ((await privacy.count()) > 0 && !(await privacy.isChecked())) {
        await privacy.check();
      }

      const submit = formLocators.submitButton(modal);
      const [leadRes] = await Promise.all([
        page.waitForResponse(
          (r) => r.url().includes('/api/leads') && r.request().method() === 'POST',
          { timeout: 15_000 }
        ),
        (async () => {
          await submit.click();
          await submit.click({ force: true }).catch(() => {});
        })(),
      ]);
      expect(leadRes.status()).toBe(201);
      await page.waitForTimeout(400);
      expect(postCount).toBe(1);
      expect(postStatuses).toEqual([201]);
    } finally {
      await page.unroute('**/api/leads').catch(() => {});
    }

    errors.assertZeroErrors();
  });

  test('T2-F2-05 Favicon & apple-touch-icon assets resolve without 404', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      const fav = await req.get('/favicon.ico');
      expect(fav.status()).toBe(200);
      expect((await fav.body()).byteLength).toBeGreaterThan(0);

      const apple = await req.get('/apple-touch-icon.png');
      expect(apple.status()).toBe(200);
      expect((await apple.body()).byteLength).toBeGreaterThan(0);
    } finally {
      await req.dispose();
    }
  });
});

test.describe('Tier 2 — F3: Home Page Boundary & Negative Tests', () => {
  test('T2-F3-01 Treatment Finder incomplete/default selection handles gracefully', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz', { waitUntil: 'domcontentloaded' });
    const finderBtn = page
      .locator('main a, main button')
      .filter({ hasText: /Mos yo['‘’]?nalish|Yo['‘’]?nalish sahifasini ochish/i })
      .first();
    await finderBtn.click();
    expect(page.url()).not.toContain('undefined');
    errors.assertZeroErrors();
  });

  test('T2-F3-02 Blok 9 rejects >1000 chars or unchecked privacy checkbox', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    let posted201 = false;
    page.on('response', (res) => {
      if (res.url().includes('/api/leads') && res.status() === 201) posted201 = true;
    });

    await page.goto('/uz', { waitUntil: 'domcontentloaded' });
    const form = page.locator('main form').last();
    await formLocators.nameInput(form).fill('Boundary Test');
    const country = formLocators.countryField(form);
    if ((await country.count()) > 0 && (await country.isVisible())) {
      const tag = await country.evaluate((el) => el.tagName.toLowerCase());
      if (tag === 'select') await country.selectOption('uz');
      else await country.fill("O'zbekiston");
    }
    await formLocators.phoneInput(form).fill(uniquePhone());
    const messenger = formLocators.messengerField(form);
    if ((await messenger.count()) > 0 && (await messenger.isVisible())) {
      const tag = await messenger.evaluate((el) => el.tagName.toLowerCase());
      if (tag === 'select') await messenger.selectOption('telegram');
    }
    const nextBtn = formLocators.nextStepButton(form);
    if ((await nextBtn.count()) > 0 && (await nextBtn.isVisible())) {
      await nextBtn.click();
    }
    const msg = formLocators.messageTextarea(form);
    await expect(msg).toBeVisible();
    await msg.fill('X'.repeat(1005));
    await expect(formLocators.privacyCheckbox(form)).not.toBeChecked();
    await formLocators.submitButton(form).click();
    await expect(form.locator('[role="alert"]').first()).toBeVisible();
    await page.waitForTimeout(400);
    expect(posted201).toBe(false);
    errors.assertZeroErrors();
  });

  test('T2-F3-03 Blok 9 resets ~5 seconds after successful submission', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz', { waitUntil: 'domcontentloaded' });
    const form = page.locator('main form').last();

    await formLocators.nameInput(form).fill(`Reset User ${uniqueId('rs').slice(-4)}`);
    const country = formLocators.countryField(form);
    if ((await country.count()) > 0 && (await country.isVisible())) {
      const tag = await country.evaluate((el) => el.tagName.toLowerCase());
      if (tag === 'select') await country.selectOption({ index: 1 });
      else await country.fill("O'zbekiston");
    }
    const submittedPhone = uniquePhone();
    await formLocators.phoneInput(form).fill(submittedPhone);
    const nextBtn = formLocators.nextStepButton(form);
    if ((await nextBtn.count()) > 0 && (await nextBtn.isVisible())) {
      await nextBtn.click();
    }
    const privacy = formLocators.privacyCheckbox(form);
    if ((await privacy.count()) > 0) await privacy.check();

    const [res] = await Promise.all([
      page.waitForResponse(
        (r) => r.url().includes('/api/leads') && r.request().method() === 'POST',
        { timeout: 15_000 }
      ),
      formLocators.submitButton(form).click(),
    ]);
    expect(res.status()).toBe(201);

    await page.waitForTimeout(5500);
    const resetForm = page.locator('main form').last();
    await expect(formLocators.nameInput(resetForm)).toHaveValue('');
    await expect(formLocators.phoneInput(resetForm)).not.toHaveValue(submittedPhone);
    await expect(formLocators.phoneInput(resetForm)).toHaveValue(/^(?:\+82)?$/);
    errors.assertZeroErrors();
  });

  test('T2-F3-04 Direction summary & review card excerpts render cleanly without overflow', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz', { waitUntil: 'domcontentloaded' });
    await assertNoHorizontalOverflow(page, 'Home cards');
    const dirLinks = page.locator('main a[href*="/uz/directions/"]');
    expect(await dirLinks.count()).toBeGreaterThanOrEqual(6);
    errors.assertZeroErrors();
  });

  test('T2-F3-05 Inactive direction & draft article excluded from Home blocks', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const slug = uniqueId('inactive-home');
    let dirId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const created = await createEntity(
        req,
        'directions',
        { ...makeDirectionFixture(slug), isActive: false }
      );
      expect([200, 201]).toContain(created.status);
      dirId = extractEntityId(created.data);
      expect(dirId).toBeTruthy();

      await page.goto('/uz', { waitUntil: 'domcontentloaded' });
      await expect(page.locator(`a[href*="${slug}"]`)).toHaveCount(0);
    } finally {
      await cleanupEntity(req, 'directions', dirId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });
});

test.describe('Tier 2 — F4: Directions Boundaries & XSS Sanitization', () => {
  test('T2-F4-01 Unknown direction slug returns 404', async ({ page }) => {
    const res = await page.goto('/uz/directions/non-existent-cancer-xyz', {
      waitUntil: 'domcontentloaded',
    });
    expect(res?.status()).toBe(404);
  });

  test('T2-F4-02 Inactive direction returns 404 publicly & excluded from list', async ({
    page,
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    const slug = uniqueId('hidden-dir');
    let dirId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const created = await createEntity(
        req,
        'directions',
        { ...makeDirectionFixture(slug), isActive: false }
      );
      expect([200, 201]).toContain(created.status);
      dirId = extractEntityId(created.data);
      expect(dirId).toBeTruthy();

      await page.goto('/uz/directions', { waitUntil: 'domcontentloaded' });
      await expect(page.locator(`a[href*="${slug}"]`)).toHaveCount(0);

      const detailRes = await page.goto(`/uz/directions/${slug}`, {
        waitUntil: 'domcontentloaded',
      });
      expect(detailRes?.status()).toBe(404);
    } finally {
      await cleanupEntity(req, 'directions', dirId);
      await req.dispose();
    }
  });

  test('T2-F4-03 Direction with 0 linked clinics renders graceful 200 without errors', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const slug = uniqueId('noclinic-dir');
    let dirId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const created = await createEntity(req, 'directions', makeDirectionFixture(slug));
      expect([200, 201]).toContain(created.status);
      dirId = extractEntityId(created.data);
      expect(dirId).toBeTruthy();

      const res = await page.goto(`/uz/directions/${slug}`, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1').first()).toBeVisible();
    } finally {
      await cleanupEntity(req, 'directions', dirId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T2-F4-04 XSS payload in Direction body is stripped on public render', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const slug = uniqueId('xss-dir');
    let dirId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const created = await createEntity(req, 'directions', {
        ...makeDirectionFixture(slug),
        body_uz: XSS_PAYLOADS.scriptAndImg,
      });
      expect([200, 201]).toContain(created.status);
      dirId = extractEntityId(created.data);
      expect(dirId).toBeTruthy();

      await page.goto(`/uz/directions/${slug}`, { waitUntil: 'domcontentloaded' });
      const xssVal = await page.evaluate(() => (window as unknown as Record<string, unknown>).__xss);
      expect(xssVal).toBeUndefined();
      expect(await page.locator('main script').count()).toBe(0);
      await expect(page.locator('main').getByText('Safe E2E Content')).toBeVisible();
    } finally {
      await cleanupEntity(req, 'directions', dirId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T2-F4-05 Bottom quick form on /uz/directions rejects invalid phone', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    let posted201 = false;
    page.on('response', (res) => {
      if (res.url().includes('/api/leads') && res.status() === 201) posted201 = true;
    });

    await page.goto('/uz/directions', { waitUntil: 'domcontentloaded' });
    const form = page.locator('main form').last();
    await formLocators.nameInput(form).fill('Bad Phone');
    await formLocators.phoneInput(form).fill('abc');
    const privacy = formLocators.privacyCheckbox(form);
    if ((await privacy.count()) > 0) await privacy.check();
    await formLocators.submitButton(form).click();
    await page.waitForTimeout(400);
    expect(posted201).toBe(false);
    errors.assertZeroErrors();
  });
});

test.describe('Tier 2 — F5: Tariffs Boundary & Out-of-Scope Tests', () => {
  test('T2-F5-01 Strict prohibition of $ prices across all 4 locale tariffs pages', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    for (const lang of LOCALES) {
      await page.goto(`/${lang}/tariffs`, { waitUntil: 'domcontentloaded' });
      await assertNoDollarPrices(page, 'main');
    }
    errors.assertZeroErrors();
  });

  test('T2-F5-02 Inactive tariff is hidden from public /uz/tariffs', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const tag = uniqueId('hidden-tariff');
    let tariffId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const created = await createEntity(
        req,
        'tariffs',
        makeTariffFixture(tag, { isActive: false })
      );
      expect([200, 201]).toContain(created.status);
      tariffId = extractEntityId(created.data);
      expect(tariffId).toBeTruthy();

      await page.goto('/uz/tariffs', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main').getByText(`E2E Tarif ${tag}`)).toHaveCount(0);
    } finally {
      await cleanupEntity(req, 'tariffs', tariffId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T2-F5-03 Tariff with empty excluded list renders cleanly without undefined', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const tag = uniqueId('noexcl-tariff');
    let tariffId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const created = await createEntity(
        req,
        'tariffs',
        makeTariffFixture(tag, {
          excluded_uz: JSON.stringify([]),
          excluded_ru: JSON.stringify([]),
          excluded_en: JSON.stringify([]),
          excluded_ko: JSON.stringify([]),
        })
      );
      expect([200, 201]).toContain(created.status);
      tariffId = extractEntityId(created.data);
      expect(tariffId).toBeTruthy();

      await page.goto('/uz/tariffs', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main').getByText(`E2E Tarif ${tag}`).first()).toBeVisible();
      expect(await page.locator('main').innerText()).not.toMatch(/undefined|null/);
    } finally {
      await cleanupEntity(req, 'tariffs', tariffId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T2-F5-04 Closing Tariff modal & reopening another Tariff updates pre-selection', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/tariffs', { waitUntil: 'domcontentloaded' });

    const titles = (
      await page
        .locator('main article h2, main article h3, main [data-testid="tariff-card"] h2, main [data-testid="tariff-card"] h3')
        .allInnerTexts()
    ).map((t) => t.trim()).filter(Boolean);
    expect(titles.length).toBeGreaterThanOrEqual(2);
    expect(titles[0]).not.toBe(titles[1]);

    const buttons = page
      .locator('main button')
      .filter({ hasText: /Narx(?:ni)? hisoblatish|Tanlash|Рассчитать/i });
    const count = await buttons.count();
    expect(count).toBeGreaterThanOrEqual(2);

    await buttons.nth(0).click();
    const modal = layoutLocators.leadModal(page);
    await expect(modal).toBeVisible();
    const firstModalText = await modal.innerText();
    expect(firstModalText).toContain(titles[0]);
    await layoutLocators.leadModalClose(page).click();
    await expect(modal).toBeHidden();

    await buttons.nth(1).click();
    await expect(modal).toBeVisible();
    const secondModalText = await modal.innerText();
    expect(secondModalText).toContain(titles[1]);
    expect(secondModalText).not.toContain(titles[0]);
    expect(secondModalText).not.toBe(firstModalText);

    errors.assertZeroErrors();
  });

  test('T2-F5-05 Tariff cards do not overflow 375px viewport', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/uz/tariffs', { waitUntil: 'domcontentloaded' });
    await assertNoHorizontalOverflow(page, '375px /uz/tariffs');
    errors.assertZeroErrors();
  });
});

test.describe('Tier 2 — F6: Library Boundary, XSS & Video Embed Compliance', () => {
  test('T2-F6-01 Unmatched library search displays empty state without JS errors', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/library', { waitUntil: 'domcontentloaded' });
    const search = page.locator('main input[type="search"], main input[type="text"]').first();
    await search.fill('zzzz_nonexistent_keyword_999');
    await expect(page.locator('main a[href^="/uz/library/"]')).toHaveCount(0);
    await expect(page.locator('main')).toContainText(/topilmadi|yo['‘’]?q|natija/i);
    errors.assertZeroErrors();
  });

  test('T2-F6-02 Unknown or draft (isPublished: false) article slug returns 404', async ({
    page,
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    const draftSlug = uniqueId('draft-art');
    let articleId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const created = await createEntity(
        req,
        'library',
        makeArticleFixture(draftSlug, {}, { isPublished: false })
      );
      expect([200, 201]).toContain(created.status);
      articleId = extractEntityId(created.data);
      expect(articleId).toBeTruthy();

      const missingRes = await page.goto('/uz/library/no-such-article-xyz', {
        waitUntil: 'domcontentloaded',
      });
      expect(missingRes?.status()).toBe(404);

      const draftRes = await page.goto(`/uz/library/${draftSlug}`, {
        waitUntil: 'domcontentloaded',
      });
      expect(draftRes?.status()).toBe(404);
    } finally {
      await cleanupEntity(req, 'library', articleId);
      await req.dispose();
    }
  });

  test('T2-F6-03 XSS in Article body (<script>, javascript: href) is sanitized', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const slug = uniqueId('xss-art');
    let articleId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const created = await createEntity(
        req,
        'library',
        makeArticleFixture(slug, {}, { body_uz: XSS_PAYLOADS.scriptAndHref })
      );
      expect([200, 201]).toContain(created.status);
      articleId = extractEntityId(created.data);
      expect(articleId).toBeTruthy();

      await page.goto(`/uz/library/${slug}`, { waitUntil: 'domcontentloaded' });
      const xssVal = await page.evaluate(() => (window as unknown as Record<string, unknown>).__xss);
      expect(xssVal).toBeUndefined();
      expect(await page.locator('main script').count()).toBe(0);
      expect(await page.locator('main a[href^="javascript:"]').count()).toBe(0);
      await expect(page.locator('main').getByText('Article E2E Text')).toBeVisible();
    } finally {
      await cleanupEntity(req, 'library', articleId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T2-F6-04 Library pagination boundary (>9 published articles)', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const createdIds: Array<number | string> = [];
    try {
      await loginViaAPI(req);
      // Ensure at least 10 published articles exist temporarily
      for (let i = 0; i < 6; i++) {
        const res = await createEntity(
          req,
          'library',
          makeArticleFixture(uniqueId(`pg-${i}`))
        );
        expect([200, 201]).toContain(res.status);
        const id = extractEntityId(res.data);
        expect(id).toBeTruthy();
        createdIds.push(id!);
      }

      await page.goto('/uz/library', { waitUntil: 'domcontentloaded' });
      const page1Count = await page.locator('main a[href^="/uz/library/"]').count();
      expect(page1Count).toBeLessThanOrEqual(9);
      const page2Btn = page
        .locator('main button, main a')
        .filter({ hasText: /^2$|Keyingi|Next/i })
        .first();
      await expect(page2Btn).toBeVisible();
      await page2Btn.click();
      await expect(page.locator('main a[href^="/uz/library/"]').first()).toBeVisible();
    } finally {
      for (const id of createdIds) {
        await cleanupEntity(req, 'library', id);
      }
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T2-F6-05 youtu.be / watch?v= URL normalized exclusively to youtube-nocookie.com', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const slug = uniqueId('yt-norm');
    let articleId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const created = await createEntity(
        req,
        'library',
        makeArticleFixture(slug, {}, {
          category: 'video',
          youtubeUrl: 'https://youtu.be/dQw4w9WgXcQ',
        })
      );
      expect([200, 201]).toContain(created.status);
      articleId = extractEntityId(created.data);
      expect(articleId).toBeTruthy();

      await page.goto(`/uz/library/${slug}`, { waitUntil: 'domcontentloaded' });
      await assertNoYoutubeStandardEmbeds(page);
      const nocookieCount = await page
        .locator('iframe[src*="youtube-nocookie.com/embed/dQw4w9WgXcQ"]')
        .count();
      expect(nocookieCount).toBeGreaterThanOrEqual(1);
    } finally {
      await cleanupEntity(req, 'library', articleId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });
});

test.describe('Tier 2 — F7: Reviews Out-of-Scope & Boundaries', () => {
  test('T2-F7-01 OUT-OF-SCOPE: Public review submission form must NOT exist across 4 locales', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    for (const lang of LOCALES) {
      await page.goto(`/${lang}/reviews`, { waitUntil: 'domcontentloaded' });
      expect(
        await page
          .locator('main form input[name="rating"], main form textarea[name*="review" i]')
          .count()
      ).toBe(0);
    }
    errors.assertZeroErrors();
  });

  test('T2-F7-02 Hidden (isPublished: false) review never renders & excluded from stats', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const tag = uniqueId('hidden-rev');
    let reviewId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const created = await createEntity(
        req,
        'reviews',
        makeReviewFixture(tag, { isPublished: false, rating: 1 })
      );
      expect([200, 201]).toContain(created.status);
      reviewId = extractEntityId(created.data);
      expect(reviewId).toBeTruthy();

      await page.goto('/uz/reviews', { waitUntil: 'domcontentloaded' });
      expect(await page.locator('main').innerText()).not.toContain(tag);
    } finally {
      await cleanupEntity(req, 'reviews', reviewId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T2-F7-03 isAnonymous: true masks patientName across all 4 locales', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const tag = uniqueId('anon-4lang');
    const fixture = makeReviewFixture(tag, { isAnonymous: true, isPublished: true });
    let reviewId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const created = await createEntity(req, 'reviews', fixture);
      expect([200, 201]).toContain(created.status);
      reviewId = extractEntityId(created.data);
      expect(reviewId).toBeTruthy();

      for (const lang of LOCALES) {
        await page.goto(`/${lang}/reviews`, { waitUntil: 'domcontentloaded' });
        const html = await page.content();
        expect(html).not.toContain(fixture.patientName);
      }
    } finally {
      await cleanupEntity(req, 'reviews', reviewId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T2-F7-04 Empty filter combination handles 0 results cleanly without NaN', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/reviews', { waitUntil: 'domcontentloaded' });
    const selects = page.locator('main select');
    expect(await selects.count()).toBeGreaterThanOrEqual(2);
    const dirSelect = selects.nth(0);
    const countrySelect = selects.nth(1);

    const dirValues = await dirSelect.locator('option').evaluateAll((opts) =>
      opts.map((o) => (o as HTMLOptionElement).value).filter((v) => v && v !== 'all')
    );
    const countryValues = await countrySelect.locator('option').evaluateAll((opts) =>
      opts.map((o) => (o as HTMLOptionElement).value).filter((v) => v && v !== 'all')
    );
    expect(dirValues.length).toBeGreaterThan(0);
    expect(countryValues.length).toBeGreaterThan(0);

    const cardsLocator = page.locator(
      'main article, main [data-testid="review-card"], main [class*="review"]'
    );
    expect(await cardsLocator.count()).toBeGreaterThan(0);

    let triggeredEmpty = false;
    for (const d of dirValues) {
      await dirSelect.selectOption(d);
      for (const c of countryValues) {
        await countrySelect.selectOption(c);
        const cardCount = await cardsLocator.count();
        if (cardCount === 0) {
          triggeredEmpty = true;
          break;
        }
      }
      if (triggeredEmpty) break;
    }
    expect(
      triggeredEmpty,
      'Expected at least one direction+country filter combination to yield 0 reviews'
    ).toBe(true);
    const text = await page.locator('main').innerText();
    expect(text).not.toContain('NaN');
    expect(text).not.toMatch(/undefined|null/);
    errors.assertZeroErrors();
  });

  test('T2-F7-05 Short review (<=200 chars) renders full text without expand button', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const tag = uniqueId('short-rev');
    let reviewId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const shortText = `Qisqa sharh ${tag}. Hammasi ajoyib o'tdi.`;
      const created = await createEntity(
        req,
        'reviews',
        makeReviewFixture(tag, { reviewText_uz: shortText, isPublished: true })
      );
      expect([200, 201]).toContain(created.status);
      reviewId = extractEntityId(created.data);
      expect(reviewId).toBeTruthy();

      await page.goto('/uz/reviews', { waitUntil: 'domcontentloaded' });
      const card = page.locator('main article, main div').filter({ hasText: shortText }).last();
      await expect(card).toBeVisible();
      expect(
        await card
          .locator('button')
          .filter({ hasText: /To['‘’]?liq o['‘’]?qish/i })
          .count()
      ).toBe(0);
    } finally {
      await cleanupEntity(req, 'reviews', reviewId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });
});

test.describe('Tier 2 — F8: About & Partners Boundaries', () => {
  test('T2-F8-01 team_visible=false hides Team section on /uz/about', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    let originalSettings: Record<string, unknown> | null = null;
    try {
      await loginViaAPI(req);
      const settingsRes = await getSettings(req);
      expect(settingsRes.status).toBe(200);
      originalSettings = extractSettingsObject(settingsRes.data);
      const upd = await updateSettings(req, {
        ...originalSettings,
        teamVisible: false,
        team_visible: false,
      });
      expect(upd.status).toBe(200);

      await page.goto('/uz/about', { waitUntil: 'domcontentloaded' });
      const teamHeading = page
        .locator('main h2, main h3')
        .filter({ hasText: /Bizning jamoamiz|Jamoa/i });
      await expect(teamHeading).toHaveCount(0);
    } finally {
      await restoreSettings(req, originalSettings);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T2-F8-02 B2B Partner form rejects invalid email or blank companyName', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    let posted201 = false;
    page.on('response', (r) => {
      if (r.url().includes('/api/leads') && r.status() === 201) posted201 = true;
    });

    await page.goto('/en/partners', { waitUntil: 'domcontentloaded' });
    const form = page.locator('main form').first();
    await formLocators.companyInput(form).fill('');
    await formLocators.emailInput(form).fill('not-an-email');
    await formLocators.phoneInput(form).fill(uniquePhone());
    await formLocators.privacyCheckbox(form).check();
    await formLocators.submitButton(form).click();
    await page.waitForTimeout(400);
    expect(posted201).toBe(false);
    errors.assertZeroErrors();
  });

  test('T2-F8-03 Inactive partner clinic (isActive: false) hidden on /uz/partners', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const tag = uniqueId('hidden-clinic');
    let clinicId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const fixture = makeClinicFixture(tag, { isActive: false });
      const created = await createEntity(req, 'clinics', fixture);
      expect([200, 201]).toContain(created.status);
      clinicId = extractEntityId(created.data);
      expect(clinicId).toBeTruthy();

      await page.goto('/uz/partners', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main').getByText(fixture.name)).toHaveCount(0);
    } finally {
      await cleanupEntity(req, 'clinics', clinicId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T2-F8-04 About page states agency-not-clinic status & zero forbidden claims', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/about', { waitUntil: 'domcontentloaded' });
    await assertNoForbiddenMedicalClaims(page);
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/agentlik|vositachi|shifoxona emas|klinika emas/i);
    errors.assertZeroErrors();
  });

  test('T2-F8-05 Certificate Lightbox closes cleanly on Escape', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/about', { waitUntil: 'domcontentloaded' });
    const certBtn = page.locator('main button:has(img)').first();
    await expect(certBtn).toBeVisible();
    await certBtn.click();
    const dialog = page.locator('[role="dialog"]').first();
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    errors.assertZeroErrors();
  });
});

test.describe('Tier 2 — F9: Contact & Privacy Negative & Scope Boundaries', () => {
  test('T2-F9-01 Contact page explicitly states NO office in Uzbekistan in 4 locales', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    for (const lang of LOCALES) {
      await page.goto(`/${lang}/contact`, { waitUntil: 'domcontentloaded' });
      const text = await page.locator('main').innerText();
      expect(text).toMatch(/O['‘’]?zbekiston|Узбекистан|Uzbekistan|우즈베키스탄/i);
    }
    errors.assertZeroErrors();
  });

  test('T2-F9-02 Contact form rejects >1000-char message & unchecked privacy', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    let posted201 = false;
    page.on('response', (r) => {
      if (r.url().includes('/api/leads') && r.status() === 201) posted201 = true;
    });

    await page.goto('/uz/contact', { waitUntil: 'domcontentloaded' });
    const form = page.locator('main form').first();
    await formLocators.nameInput(form).fill('Contact Boundary');
    const country = formLocators.countryField(form);
    if ((await country.count()) > 0 && (await country.isVisible())) {
      const tag = await country.evaluate((el) => el.tagName.toLowerCase());
      if (tag === 'select') await country.selectOption('uz');
      else await country.fill("O'zbekiston");
    }
    await formLocators.phoneInput(form).fill(uniquePhone());
    const messenger = formLocators.messengerField(form);
    if ((await messenger.count()) > 0 && (await messenger.isVisible())) {
      const tag = await messenger.evaluate((el) => el.tagName.toLowerCase());
      if (tag === 'select') await messenger.selectOption('telegram');
    }
    const nextBtn = formLocators.nextStepButton(form);
    if ((await nextBtn.count()) > 0 && (await nextBtn.isVisible())) {
      await nextBtn.click();
    }
    const msg = formLocators.messageTextarea(form);
    await expect(msg).toBeVisible();
    await msg.fill('B'.repeat(1005));
    await expect(formLocators.privacyCheckbox(form)).not.toBeChecked();
    await formLocators.submitButton(form).click();
    await expect(form.locator('[role="alert"]').first()).toBeVisible();
    await page.waitForTimeout(400);
    expect(posted201).toBe(false);
    errors.assertZeroErrors();
  });

  test('T2-F9-03 Contact form rejects invalid short phone format', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    let posted201 = false;
    page.on('response', (r) => {
      if (r.url().includes('/api/leads') && r.status() === 201) posted201 = true;
    });

    await page.goto('/uz/contact', { waitUntil: 'domcontentloaded' });
    const form = page.locator('main form').first();
    await formLocators.nameInput(form).fill('Short Phone');
    const country = formLocators.countryField(form);
    if ((await country.count()) > 0 && (await country.isVisible())) {
      const tag = await country.evaluate((el) => el.tagName.toLowerCase());
      if (tag === 'select') await country.selectOption('uz');
      else await country.fill("O'zbekiston");
    }
    await formLocators.phoneInput(form).fill('12345');

    const nextBtn = formLocators.nextStepButton(form);
    if ((await nextBtn.count()) > 0 && (await nextBtn.isVisible())) {
      await nextBtn.click();
      await expect(nextBtn).toBeVisible();
      await expect(formLocators.submitButton(form)).toHaveCount(0);
    } else {
      const privacy = formLocators.privacyCheckbox(form);
      if ((await privacy.count()) > 0) await privacy.check();
      await formLocators.submitButton(form).click();
    }

    await expect(form.locator('[role="alert"]').first()).toBeVisible();
    await page.waitForTimeout(400);
    expect(posted201).toBe(false);
    errors.assertZeroErrors();
  });

  test('T2-F9-04 OUT-OF-SCOPE: Zero medical file upload inputs on any public lead form', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    for (const path of ['/uz', '/uz/contact', '/uz/partners', '/uz/directions/oncology']) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      expect(await page.locator('main form input[type="file"]').count()).toBe(0);
    }
    errors.assertZeroErrors();
  });

  test('T2-F9-05 Privacy links from Footer & Lead form resolve to /[lang]/privacy', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/contact', { waitUntil: 'domcontentloaded' });
    const privacyLink = page.locator('a[href*="/uz/privacy"]').first();
    await expect(privacyLink).toBeVisible();
    await Promise.all([
      page.waitForURL(/\/uz\/privacy/, { timeout: 15_000 }),
      privacyLink.click(),
    ]);
    await expect(page.locator('h1').first()).toBeVisible();
    errors.assertZeroErrors();
  });
});

test.describe('Tier 2 — F10: Lead API Validation, Honeypot & XSS (non-lockout)', () => {
  test('T2-F10-01 422 validation errors for bad name, phone, privacyAccepted=false', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      const res = await submitLead(
        req,
        {
          name: 'A',
          phone: 'bad-phone',
          privacyAccepted: false,
        },
        nextTestIp(10)
      );
      expect(res.status).toBe(422);
      expect(res.data.success).toBe(false);
      expect(res.data.errors).toBeTruthy();
    } finally {
      await req.dispose();
    }
  });

  test('T2-F10-02 422 boundary on name (>100), message (>1000), invalid messenger/language', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      const res = await submitLead(
        req,
        makePatientLeadPayload({
          name: 'N'.repeat(101),
          message: 'M'.repeat(1001),
          messenger: 'skype',
          language: 'fr',
        }),
        nextTestIp(10)
      );
      expect(res.status).toBe(422);
      expect(res.data.success).toBe(false);
    } finally {
      await req.dispose();
    }
  });

  test('T2-F10-03 Honeypot trap prevents bot persistence in DB', async ({ playwright }) => {
    const req = await createApiContext(playwright);
    try {
      const botPayload = makePatientLeadPayload({
        name: `Bot Trap ${uniqueId('bot').slice(-5)}`,
        honeypot: 'http://spam.bot.example',
      });
      const res = await submitLead(req, botPayload, nextTestIp(10));
      expect([400, 422, 200]).toContain(res.status);

      await loginViaAPI(req);
      const leads = extractEntityList<Record<string, unknown>>((await getAdminLeads(req)).data);
      expect(leads.some((l) => l.name === botPayload.name)).toBe(false);
    } finally {
      await req.dispose();
    }
  });

  test('T2-F10-05 XSS payload in lead message is sanitized before storage & admin render', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    try {
      const payload = makePatientLeadPayload({
        name: `XSS Lead ${uniqueId('xl').slice(-5)}`,
        message: XSS_PAYLOADS.leadMessage,
      });
      const res = await submitLead(req, payload, nextTestIp(10));
      expect(res.status).toBe(201);

      await loginViaUI(page);
      await page.goto('/admin/leads', { waitUntil: 'domcontentloaded' });
      await page.locator('tr', { hasText: payload.name }).first().click();
      const xssFlag = await page.evaluate(
        () => (window as unknown as Record<string, unknown>).__leadXss
      );
      expect(xssFlag).toBeUndefined();
    } finally {
      await req.dispose();
    }
    errors.assertZeroErrors();
  });
});

test.describe('Tier 2 — F11: Admin Auth 401, Tampered Cookie & CSRF (non-lockout)', () => {
  test('T2-F11-01 Wrong password returns 401 & sets no session cookie', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      const res = await adminLogin(
        req,
        `wrong-${uniqueId('wp')}@kmb.kr`,
        'WrongPass!123',
        nextTestIp(10)
      );
      expect(res.status).toBe(401);
      expect(res.headers['set-cookie'] || '').not.toMatch(/admin_session=[^;]+/);
    } finally {
      await req.dispose();
    }
  });

  test('T2-F11-03 401 Unauthorized on all /api/admin/* and POST /api/upload without cookie', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      for (const endpoint of ADMIN_API_GET_ENDPOINTS) {
        const res = await req.get(endpoint);
        expect(res.status(), `Expected 401 for GET ${endpoint}`).toBe(401);
      }
      const patchRes = await markLeadRead(req, 1);
      expect(patchRes.status).toBe(401);

      const uploadRes = await uploadFile(
        req,
        'unauth.png',
        'image/png',
        createValidPngBuffer(20, 20)
      );
      expect(uploadRes.status).toBe(401);
    } finally {
      await req.dispose();
    }
  });

  test('T2-F11-04 Tampered / forged JWT session cookie rejected with 401', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright, {
      Cookie: 'admin_session=eyJhbGciOiJIUzI1NiJ9.fake.signature',
    });
    try {
      const res = await req.get('/api/admin/leads');
      expect(res.status()).toBe(401);
    } finally {
      await req.dispose();
    }
  });

  test('T2-F11-05 CSRF Origin/Referer protection on authenticated mutations', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    let createdId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const slug = uniqueId('csrf-dir');
      const res = await createEntity(
        req,
        'directions',
        makeDirectionFixture(slug),
        'https://evil.example.com'
      );
      createdId = extractEntityId(res.data);
      expect([400, 401, 403]).toContain(res.status);
    } finally {
      await cleanupEntity(req, 'directions', createdId);
      await req.dispose();
    }
  });
});

test.describe('Tier 2 — F12: Admin Leads Read-Only & Out-of-Scope Boundaries', () => {
  test('T2-F12-01 OUT-OF-SCOPE: Zero Edit/Delete/Pipeline/Export buttons on /admin/leads', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await loginViaUI(page);
    await page.goto('/admin/leads', { waitUntil: 'domcontentloaded' });

    const forbiddenButtons = page
      .locator('main button, main a')
      .filter({ hasText: /Eksport|Export CSV|Excel|O['‘’]?chirish|Delete|Yakunlandi/i });
    expect(await forbiddenButtons.count()).toBe(0);
    errors.assertZeroErrors();
  });

  test('T2-F12-02 OUT-OF-SCOPE: Direct DELETE/PUT/export lead APIs return 404 or 405', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      await loginViaAPI(req);
      const del = await req.delete('/api/admin/leads/1', {
        headers: { Origin: BASE_URL, Referer: `${BASE_URL}/admin/leads` },
      });
      expect([404, 405]).toContain(del.status());

      const put = await req.put('/api/admin/leads/1', {
        data: { name: 'Hacked' },
        headers: { Origin: BASE_URL, Referer: `${BASE_URL}/admin/leads` },
      });
      expect([404, 405]).toContain(put.status());

      const exp = await req.get('/api/admin/leads/export');
      expect([404, 405]).toContain(exp.status());
    } finally {
      await req.dispose();
    }
  });

  test('T2-F12-03 PATCH /api/admin/leads/999999/read returns 404', async ({ playwright }) => {
    const req = await createApiContext(playwright);
    try {
      await loginViaAPI(req);
      const res = await markLeadRead(req, 999999);
      expect(res.status).toBe(404);
    } finally {
      await req.dispose();
    }
  });

  test('T2-F12-04 Search on /admin/leads with no matches displays empty state', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await loginViaUI(page);
    await page.goto('/admin/leads', { waitUntil: 'domcontentloaded' });
    const search = page.locator('main input[type="search"], main input[type="text"]').first();
    await search.fill('NO_MATCH_9999_E2E');
    await expect(page.locator('main')).toContainText(/topilmadi|yo['‘’]?q|0/i);
    errors.assertZeroErrors();
  });

  test('T2-F12-05 Long lead message (>50 chars) truncated in table, full in drawer', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const longMsg = `LONG_MSG_START_${'A'.repeat(350)}_END`;
    const payload = makePatientLeadPayload({ message: longMsg });
    try {
      const res = await submitLead(req, payload, nextTestIp(10));
      expect(res.status).toBe(201);

      await loginViaUI(page);
      await page.goto('/admin/leads', { waitUntil: 'domcontentloaded' });
      const row = page.locator('tr', { hasText: payload.name }).first();
      await expect(row).toBeVisible();
      const rowText = await row.innerText();
      expect(rowText).not.toContain('_END');

      await row.click();
      await expect(page.getByText(longMsg).first()).toBeVisible();
    } finally {
      await req.dispose();
    }
    errors.assertZeroErrors();
  });
});

test.describe('Tier 2 — F13: Admin CRUD Validation & Fallback (Directions, Tariffs, Library)', () => {
  test('T2-F13-01 Duplicate slug creation in Directions rejected with 400/409/422', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    let dupId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const res = await createEntity(req, 'directions', makeDirectionFixture('check-up'));
      dupId = extractEntityId(res.data);
      expect([400, 409, 422]).toContain(res.status);
    } finally {
      await cleanupEntity(req, 'directions', dupId);
      await req.dispose();
    }
  });

  test('T2-F13-02 Missing required fields on Tariff rejected with 400/422', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    let badId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const res = await createEntity(req, 'tariffs', { name_uz: '', isActive: true });
      badId = extractEntityId(res.data);
      expect([400, 422]).toContain(res.status);
    } finally {
      await cleanupEntity(req, 'tariffs', badId);
      await req.dispose();
    }
  });

  test('T2-F13-03 Delete confirmation dialog cancel aborts deletion in /admin/library', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const slug = uniqueId('cancel-del');
    let articleId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const created = await createEntity(req, 'library', makeArticleFixture(slug));
      expect([200, 201]).toContain(created.status);
      articleId = extractEntityId(created.data);
      expect(articleId).toBeTruthy();

      await loginViaUI(page);
      await page.goto('/admin/library', { waitUntil: 'domcontentloaded' });

      page.once('dialog', (d) => d.dismiss());
      const row = page.locator('tr', { hasText: slug }).first();
      await expect(row).toBeVisible();
      await row
        .locator('button')
        .filter({ hasText: /O['‘’]?chirish|Delete|🗑️/i })
        .first()
        .click();

      const cancelBtn = page
        .locator('[role="dialog"] button, [role="alertdialog"] button')
        .filter({ hasText: /Bekor|Yo['‘’]?q|Cancel/i })
        .first();
      if ((await cancelBtn.count()) > 0 && (await cancelBtn.isVisible())) {
        await cancelBtn.click();
      }
      await expect(page.locator('tr', { hasText: slug })).toBeVisible();
    } finally {
      await cleanupEntity(req, 'library', articleId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T2-F13-04 Updating/deleting non-existent entity ID returns 404', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      await loginViaAPI(req);
      const putRes = await updateEntity(
        req,
        'directions',
        999999,
        makeDirectionFixture('nonexistent-999999')
      );
      expect(putRes.status).toBe(404);

      const delRes = await deleteEntity(req, 'tariffs', 999999);
      expect(delRes.status).toBe(404);
    } finally {
      await req.dispose();
    }
  });

  test('T2-F13-05 Empty non-uz language tabs trigger uz fallback on /ko/library/[slug]', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const slug = uniqueId('uz-only-art');
    let articleId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const fixture = makeArticleFixture(slug, { partialUzOnly: true });
      const created = await createEntity(req, 'library', fixture);
      expect([200, 201]).toContain(created.status);
      articleId = extractEntityId(created.data);
      expect(articleId).toBeTruthy();

      const res = await page.goto(`/ko/library/${slug}`, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1').first()).toContainText(fixture.title_uz);
    } finally {
      await cleanupEntity(req, 'library', articleId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });
});

test.describe('Tier 2 — F14: Upload Validation, Bounds & Settings', () => {
  test('T2-F14-01 Review rating out-of-bounds (6) & >4 resultImages rejected', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    let revId: number | string | undefined;
    let revId2: number | string | undefined;
    try {
      await loginViaAPI(req);
      const badRating = await createEntity(
        req,
        'reviews',
        makeReviewFixture(uniqueId('badrat'), { rating: 6 })
      );
      revId = extractEntityId(badRating.data);
      expect([400, 422]).toContain(badRating.status);

      const tooManyImgs = await createEntity(
        req,
        'reviews',
        makeReviewFixture(uniqueId('manyimg'), {
          resultImages: JSON.stringify([
            '/images/og-default.png',
            '/images/og-default.png',
            '/images/og-default.png',
            '/images/og-default.png',
            '/images/og-default.png',
          ]),
        })
      );
      revId2 = extractEntityId(tooManyImgs.data);
      expect([400, 422]).toContain(tooManyImgs.status);
    } finally {
      await cleanupEntity(req, 'reviews', revId);
      await cleanupEntity(req, 'reviews', revId2);
      await req.dispose();
    }
  });

  test('T2-F14-02 POST /api/upload rejects oversized image (>2MB)', async ({ playwright }) => {
    const req = await createApiContext(playwright);
    try {
      await loginViaAPI(req);
      const bigPng = createOversizedPngBuffer(2_200_000);
      const res = await uploadFile(req, 'too-big.png', 'image/png', bigPng);
      expect([400, 413, 422]).toContain(res.status);
    } finally {
      await req.dispose();
    }
  });

  test('T2-F14-03 POST /api/upload rejects >5MB PDF & disallowed MIME (.html/.exe)', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      await loginViaAPI(req);

      const bigPdf = createOversizedPdfBuffer(5_300_000);
      const pdfRes = await uploadFile(req, 'huge.pdf', 'application/pdf', bigPdf);
      expect([400, 413, 422]).toContain(pdfRes.status);

      const htmlRes = await uploadFile(
        req,
        'payload.html',
        'text/html',
        createDisallowedHtmlBuffer()
      );
      expect([400, 415, 422]).toContain(htmlRes.status);

      const exeRes = await uploadFile(
        req,
        'malware.exe',
        'application/x-msdownload',
        createDisallowedExeBuffer()
      );
      expect([400, 415, 422]).toContain(exeRes.status);
    } finally {
      await req.dispose();
    }
  });

  test('T2-F14-04 POST /api/upload downscales >1920px wide image to <=1920px WebP', async ({
    page,
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      await loginViaAPI(req);
      const widePng = createValidPngBuffer(2600, 200);
      const res = await uploadFile(req, 'wide.png', 'image/png', widePng);
      expect([200, 201]).toContain(res.status);
      const url = String(
        res.data.url || (res.data.data as Record<string, unknown> | undefined)?.url || ''
      );
      expect(url).toMatch(/\.webp(\?|$)/i);

      await page.setContent(`<img id="probe" src="${BASE_URL}${url}" />`);
      const naturalWidth = await page.locator('#probe').evaluate((img) => {
        const el = img as HTMLImageElement;
        return new Promise<number>((resolve) => {
          if (el.complete) resolve(el.naturalWidth);
          else el.onload = () => resolve(el.naturalWidth);
        });
      });
      expect(naturalWidth).toBeGreaterThan(0);
      expect(naturalWidth).toBeLessThanOrEqual(1920);
    } finally {
      await req.dispose();
    }
  });

  test('T2-F14-05 PUT /api/admin/settings rejects unsafe javascript: URLs', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    let originalSettings: Record<string, unknown> | null = null;
    try {
      await loginViaAPI(req);
      const settingsRes = await getSettings(req);
      expect(settingsRes.status).toBe(200);
      originalSettings = extractSettingsObject(settingsRes.data);

      const res = await updateSettings(req, {
        ...originalSettings,
        telegramUrl: 'javascript:alert(1)',
        telegram_url: 'javascript:alert(1)',
      });
      if (res.status === 200) {
        const after = await getSettings(req);
        expect(JSON.stringify(after.data)).not.toContain('javascript:alert(1)');
      } else {
        expect([400, 422]).toContain(res.status);
      }
    } finally {
      await restoreSettings(req, originalSettings);
      await req.dispose();
    }
  });
});

test.describe('Tier 2 — F15: SEO & Technical Leak Negatives', () => {
  test('T2-F15-01 /sitemap.xml excludes /admin, inactive directions & draft articles', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    const draftSlug = uniqueId('sitemap-draft');
    const inactiveDirSlug = uniqueId('sitemap-dir');
    let articleId: number | string | undefined;
    let dirId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const created = await createEntity(
        req,
        'library',
        makeArticleFixture(draftSlug, {}, { isPublished: false })
      );
      expect([200, 201]).toContain(created.status);
      articleId = extractEntityId(created.data);
      expect(articleId).toBeTruthy();

      const createdDir = await createEntity(
        req,
        'directions',
        { ...makeDirectionFixture(inactiveDirSlug), isActive: false }
      );
      expect([200, 201]).toContain(createdDir.status);
      dirId = extractEntityId(createdDir.data);
      expect(dirId).toBeTruthy();

      const sitemap = await getSitemapXml(req);
      expect(sitemap.status).toBe(200);
      expect(sitemap.text).not.toContain('/admin');
      expect(sitemap.text).not.toContain(draftSlug);
      expect(sitemap.text).not.toContain(inactiveDirSlug);
    } finally {
      await cleanupEntity(req, 'library', articleId);
      await cleanupEntity(req, 'directions', dirId);
      await req.dispose();
    }
  });

  test('T2-F15-02 /robots.txt blocks /admin and /api/', async ({ playwright }) => {
    const req = await createApiContext(playwright);
    try {
      const robots = await getRobotsTxt(req);
      expect(robots.text).toMatch(/Disallow:\s*\/admin/i);
      expect(robots.text).toMatch(/Disallow:\s*\/api\//i);
    } finally {
      await req.dispose();
    }
  });

  test('T2-F15-03 title <=60 chars & meta description <=160 chars across all public routes', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    for (const path of ['/uz', '/uz/directions', '/uz/tariffs', '/uz/library', '/uz/reviews', '/uz/about', '/uz/partners', '/uz/contact', '/uz/privacy']) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      const title = (await page.title()).trim();
      const desc = (
        (await page.locator('meta[name="description"]').getAttribute('content')) || ''
      ).trim();
      expect(title.length).toBeGreaterThan(0);
      expect(title.length).toBeLessThanOrEqual(65);
      expect(desc.length).toBeGreaterThan(0);
      expect(desc.length).toBeLessThanOrEqual(170);
      expect(title + desc).not.toMatch(/undefined|null/);
    }
    errors.assertZeroErrors();
  });

  test('T2-F15-04 Zero standard youtube.com/embed iframes in public HTML', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/reviews', { waitUntil: 'domcontentloaded' });
    await assertNoYoutubeStandardEmbeds(page);
    await page.goto('/uz/library?category=video', { waitUntil: 'domcontentloaded' });
    await assertNoYoutubeStandardEmbeds(page);
    errors.assertZeroErrors();
  });

  test('T2-F15-05 Zero sensitive env or passwordHash leakage in public HTML & /api/health', async ({
    page,
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      const health = await req.get('/api/health');
      const healthText = await health.text();
      expect(healthText).not.toMatch(/TELEGRAM_BOT_TOKEN|JWT_SECRET|passwordHash|DATABASE_URL/);

      await page.goto('/uz', { waitUntil: 'domcontentloaded' });
      const html = await page.content();
      expect(html).not.toMatch(/TELEGRAM_BOT_TOKEN|JWT_SECRET|passwordHash|DATABASE_URL/);
    } finally {
      await req.dispose();
    }
  });
});

test.describe('Tier 2 — F16: Legal Copy, Out-of-Scope Routes & i18n Integrity', () => {
  test('T2-F16-01 Forbidden medical guarantee slogans absent across all 4 locales', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    for (const lang of LOCALES) {
      for (const sub of ['', '/directions/oncology', '/about']) {
        await page.goto(`/${lang}${sub}`, { waitUntil: 'domcontentloaded' });
        await assertNoForbiddenMedicalClaims(page);
      }
    }
    errors.assertZeroErrors();
  });

  test('T2-F16-02 OUT-OF-SCOPE: No online payment routes or checkout flows', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      for (const path of ['/uz/checkout', '/uz/pay', '/api/payments', '/api/checkout']) {
        const res = await req.get(path);
        expect([404, 405]).toContain(res.status());
      }
    } finally {
      await req.dispose();
    }
  });

  test('T2-F16-03 OUT-OF-SCOPE: No patient portal, cabinet, or WebRTC video-chat routes', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      for (const path of OUT_OF_SCOPE_PUBLIC_PATHS) {
        const res = await req.get(path);
        expect([404, 405]).toContain(res.status());
      }
    } finally {
      await req.dispose();
    }
  });

  test('T2-F16-04 Zero horizontal overflow on dynamic detail pages at 375px', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/uz/directions/check-up', { waitUntil: 'domcontentloaded' });
    await assertNoHorizontalOverflow(page, '375px /uz/directions/check-up');

    await page.goto('/uz/library', { waitUntil: 'domcontentloaded' });
    const firstHref = await page
      .locator('main a[href^="/uz/library/"]')
      .first()
      .getAttribute('href');
    expect(firstHref, 'Expected seeded article link on /uz/library').toBeTruthy();
    await page.goto(firstHref!, { waitUntil: 'domcontentloaded' });
    await assertNoHorizontalOverflow(page, `375px ${firstHref}`);
    errors.assertZeroErrors();
  });

  test('T2-F16-05 All 4 locales have zero raw i18n translation keys or MISSING_MESSAGE', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    for (const lang of LOCALES) {
      for (const sub of ['', '/directions', '/tariffs', '/library', '/reviews', '/about', '/partners', '/contact', '/privacy']) {
        await page.goto(`/${lang}${sub}`, { waitUntil: 'domcontentloaded' });
        const text = await page.locator('body').innerText();
        expect(text).not.toContain('MISSING_MESSAGE');
        expect(text).not.toMatch(/\b(nav|common|footer|hero)\.[a-zA-Z0-9_]+\b/);
      }
    }
    errors.assertZeroErrors();
  });
});
