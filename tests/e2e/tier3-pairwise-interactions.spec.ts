import { expect, test } from './helpers/test-fixture';
import {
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
  extractSettingsObject,
  getAdminLeads,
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
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  BASE_URL,
  LOCALES,
  nextTestIp,
  uniqueId,
  uniquePhone,
} from './helpers/env';
import {
  advanceLeadFormToStep2,
  formLocators,
  homeLocators,
  layoutLocators,
} from './helpers/locators';
import { createValidPngBuffer } from './fixtures/media';
import {
  makeArticleFixture,
  makeClinicFixture,
  makeDirectionFixture,
  makePatientLeadPayload,
  makeReviewFixture,
  makeTariffFixture,
  XSS_PAYLOADS,
} from './fixtures/test-data';

test.describe('Tier 3 — Cross-Feature Pairwise Interactions (18 tests)', () => {
  test('T3-01 (F1+F4+F15) Locale Switch + Deep Direction Slug + SEO hreflang & cookie', async ({
    page,
    context,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/directions/oncology', { waitUntil: 'domcontentloaded' });
    await assertSeoHead(page, { lang: 'uz' });

    const koSwitch = layoutLocators.languageSwitcherLink(page, 'ko');
    await Promise.all([
      page.waitForURL(/\/ko\/directions\/oncology/, { timeout: 15_000 }),
      koSwitch.click(),
    ]);
    await assertSeoHead(page, { lang: 'ko' });

    const cookies = await context.cookies();
    expect(cookies.find((c) => c.name === 'NEXT_LOCALE')?.value).toBe('ko');

    const req = await playwright.request.newContext({
      baseURL: BASE_URL,
      extraHTTPHeaders: { Cookie: 'NEXT_LOCALE=ko' },
    });
    try {
      const redir = await req.get('/', { maxRedirects: 0 });
      expect([307, 302, 308]).toContain(redir.status());
      expect(redir.headers()['location'] || '').toMatch(/\/ko/);
    } finally {
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T3-02 (F3+F2+F10) Treatment Finder -> Prefilled LeadModal -> POST /api/leads', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/ru', { waitUntil: 'domcontentloaded' });

    const finder = homeLocators.treatmentFinder(page);
    await expect(finder).toBeVisible();
    const dirSelect = finder.locator('select').first();
    await expect(dirSelect).toBeVisible();
    await dirSelect.selectOption('orthopedics');

    const openModalBtn = finder
      .locator('button')
      .filter({
        hasText:
          /Shaxsiy reja|Запросить персональный план|персональный план|Oldindan to['‘’]?ldirilgan|ariza modalini ochish|модал|заявк|Выбрать|Tanlash/i,
      })
      .first();
    await expect(openModalBtn).toBeVisible();
    await openModalBtn.click();

    const modal = layoutLocators.leadModal(page);
    await expect(modal).toBeVisible();
    await formLocators.nameInput(modal).fill(`RU Finder ${uniqueId('rf').slice(-4)}`);
    const country = formLocators.countryField(modal);
    if ((await country.count()) > 0 && (await country.isVisible())) {
      const tag = await country.evaluate((el) => el.tagName.toLowerCase());
      if (tag === 'select') await country.selectOption({ index: 1 });
      else await country.fill('Rossiya');
    }
    await formLocators.phoneInput(modal).fill(uniquePhone());
    const nextBtn = formLocators.nextStepButton(modal);
    if ((await nextBtn.count()) > 0 && (await nextBtn.isVisible())) {
      await nextBtn.click();
    }
    const privacy = formLocators.privacyCheckbox(modal);
    if ((await privacy.count()) > 0) await privacy.check();

    const [res] = await Promise.all([
      page.waitForResponse(
        (r) => r.url().includes('/api/leads') && r.request().method() === 'POST',
        { timeout: 15_000 }
      ),
      formLocators.submitButton(modal).click(),
    ]);
    expect(res.status()).toBe(201);
    const body = JSON.parse(res.request().postData() || '{}') as Record<string, unknown>;
    expect(body.language).toBe('ru');
    expect(body.direction).toBe('orthopedics');
    expect(body.sourcePage).toBeTruthy();
    errors.assertZeroErrors();
  });

  test('T3-03 (F5+F2+F10+F12) Tariff Card -> Modal tariffName/sourcePage -> Admin Leads Drawer', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const leadName = `Tariff Pair ${uniqueId('tp').slice(-5)}`;
    await page.goto('/uz/tariffs', { waitUntil: 'domcontentloaded' });

    await page
      .locator('main button')
      .filter({ hasText: /Narx(?:ni)? hisoblatish|Tanlash/i })
      .first()
      .click();
    const modal = layoutLocators.leadModal(page);
    await expect(modal).toBeVisible();

    await formLocators.nameInput(modal).fill(leadName);
    const country = formLocators.countryField(modal);
    if ((await country.count()) > 0 && (await country.isVisible())) {
      const tag = await country.evaluate((el) => el.tagName.toLowerCase());
      if (tag === 'select') await country.selectOption({ index: 1 });
      else await country.fill("O'zbekiston");
    }
    await formLocators.phoneInput(modal).fill(uniquePhone());
    const nextBtn = formLocators.nextStepButton(modal);
    if ((await nextBtn.count()) > 0 && (await nextBtn.isVisible())) {
      await nextBtn.click();
    }
    await formLocators.privacyCheckbox(modal).check();

    const [leadRes] = await Promise.all([
      page.waitForResponse(
        (r) => r.url().includes('/api/leads') && r.request().method() === 'POST',
        { timeout: 15_000 }
      ),
      formLocators.submitButton(modal).click(),
    ]);
    expect(leadRes.status()).toBe(201);

    await loginViaUI(page);
    await page.goto('/admin/leads', { waitUntil: 'domcontentloaded' });
    const row = page.locator('tr', { hasText: leadName }).first();
    await expect(row).toBeVisible();

    const [patchRes] = await Promise.all([
      page.waitForResponse(
        (r) => /\/api\/admin\/leads\/.+\/read/.test(r.url()) && r.request().method() === 'PATCH',
        { timeout: 15_000 }
      ),
      row.click(),
    ]);
    expect(patchRes.status()).toBe(200);

    const req = await createApiContext(playwright);
    try {
      await loginViaAPI(req);
      const list = extractEntityList<Record<string, unknown>>((await getAdminLeads(req)).data);
      const match = list.find((l) => l.name === leadName);
      expect(match?.isRead).toBe(true);
    } finally {
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T3-04 (F8+F10+F12) Partners B2B Form -> POST /api/leads (b2b) -> Admin Leads Drawer', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const tag = uniqueId('b2bp').slice(-5);
    await page.goto('/en/partners', { waitUntil: 'domcontentloaded' });
    const form = page.locator('main form').first();

    await formLocators.companyInput(form).fill(`Pairwise Clinic ${tag}`);
    await formLocators.nameInput(form).fill(`B2B Pair ${tag}`);
    await formLocators.emailInput(form).fill(`b2b-${tag}@example.com`);
    await formLocators.phoneInput(form).fill(uniquePhone());
    const country = formLocators.countryField(form);
    if ((await country.count()) > 0) {
      const t = await country.evaluate((el) => el.tagName.toLowerCase());
      if (t === 'select') await country.selectOption({ index: 1 });
      else await country.fill('Kazakhstan');
    }
    const act = formLocators.activityTypeField(form);
    if ((await act.count()) > 0) {
      const t = await act.evaluate((el) => el.tagName.toLowerCase());
      if (t === 'select') await act.selectOption({ index: 1 });
      else await act.fill('Medical Agency');
    }
    await formLocators.messageTextarea(form).fill(`Pairwise B2B ${tag}`);
    await formLocators.privacyCheckbox(form).check();

    const [res] = await Promise.all([
      page.waitForResponse(
        (r) => r.url().includes('/api/leads') && r.request().method() === 'POST',
        { timeout: 15_000 }
      ),
      formLocators.submitButton(form).click(),
    ]);
    expect(res.status()).toBe(201);

    await loginViaUI(page);
    await page.goto('/admin/leads', { waitUntil: 'domcontentloaded' });
    const row = page.locator('tr', { hasText: `B2B Pair ${tag}` }).first();
    await expect(row).toBeVisible();
    await row.click();
    await expect(page.getByText(`Pairwise Clinic ${tag}`).first()).toBeVisible();
    errors.assertZeroErrors();
  });

  test('T3-05 (F13+F4+F15) Admin Direction Update -> Public Direction, uz fallback, FAQPage JSON-LD & sitemap', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const slug = uniqueId('t3-dir');
    let dirId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const fixture = makeDirectionFixture(slug, { partialUzOnly: true });
      const created = await createEntity(req, 'directions', fixture);
      expect([200, 201]).toContain(created.status);
      dirId = extractEntityId(created.data);
      expect(dirId).toBeTruthy();

      await page.goto(`/uz/directions/${slug}`, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main')).toContainText('Davolanish qancha davom etadi?');
      const ldTexts = await page.locator('script[type="application/ld+json"]').allInnerTexts();
      expect(ldTexts.join('\n')).toContain('FAQPage');

      await page.goto(`/ko/directions/${slug}`, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('h1').first()).toContainText(fixture.name_uz);

      const sitemap = await getSitemapXml(req);
      expect(sitemap.text).toContain(slug);
    } finally {
      await cleanupEntity(req, 'directions', dirId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T3-06 (F13+F6+F15) Admin Library Draft -> Publish -> Public Video, Article JSON-LD & sitemap', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const slug = uniqueId('t3-vid');
    let articleId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const draft = makeArticleFixture(slug, {}, {
        isPublished: false,
        category: 'video',
        youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      });
      const created = await createEntity(req, 'library', draft);
      expect([200, 201]).toContain(created.status);
      articleId = extractEntityId(created.data);
      expect(articleId).toBeTruthy();

      const draftPageRes = await page.goto(`/uz/library/${slug}`, {
        waitUntil: 'domcontentloaded',
      });
      expect(draftPageRes?.status()).toBe(404);
      expect((await getSitemapXml(req)).text).not.toContain(slug);

      const pubUpd = await updateEntity(req, 'library', articleId!, { ...draft, isPublished: true });
      expect(pubUpd.status).toBe(200);
      const pubRes = await page.goto(`/uz/library/${slug}`, { waitUntil: 'domcontentloaded' });
      expect(pubRes?.status()).toBe(200);
      await assertNoYoutubeStandardEmbeds(page);
      expect(
        await page.locator('iframe[src*="youtube-nocookie.com/embed"]').count()
      ).toBeGreaterThanOrEqual(1);
      const ldTexts = await page.locator('script[type="application/ld+json"]').allInnerTexts();
      expect(ldTexts.join('\n')).toContain('Article');
      expect((await getSitemapXml(req)).text).toContain(slug);
    } finally {
      await cleanupEntity(req, 'library', articleId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T3-07 (F14+F7+F3) Admin Anonymous Review CRUD -> Reviews Stats & Home Blok 7', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const tag = uniqueId('t3-rev');
    let reviewId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const fixture = makeReviewFixture(tag, { isAnonymous: true, isPublished: true, sortOrder: 0 });
      const created = await createEntity(req, 'reviews', fixture);
      expect([200, 201]).toContain(created.status);
      reviewId = extractEntityId(created.data);
      expect(reviewId).toBeTruthy();

      await page.goto('/uz/reviews', { waitUntil: 'domcontentloaded' });
      const revText = await page.locator('main').innerText();
      expect(revText).toContain(tag);
      expect(revText).not.toContain(fixture.patientName);

      await page.goto('/uz', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main')).toContainText(tag);
      expect(await page.content()).not.toContain(fixture.patientName);
    } finally {
      await cleanupEntity(req, 'reviews', reviewId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T3-08 (F14+F4+F8+F3) Admin Clinic CRUD with WebP logo -> Home, Partners & Direction Detail', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const tag = uniqueId('t3-cln');
    let clinicId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const up = await uploadFile(req, 'clinic.png', 'image/png', createValidPngBuffer(200, 100));
      expect([200, 201]).toContain(up.status);
      const logoUrl = String(
        up.data.url || (up.data.data as Record<string, unknown> | undefined)?.url || '/images/og-default.png'
      );

      const fixture = makeClinicFixture(tag, {
        logo: logoUrl,
        directionSlugs: JSON.stringify(['check-up']),
      });
      const created = await createEntity(req, 'clinics', fixture);
      expect([200, 201]).toContain(created.status);
      clinicId = extractEntityId(created.data);
      expect(clinicId).toBeTruthy();

      await page.goto('/uz/partners', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main').getByText(fixture.name).first()).toBeVisible();

      await page.goto('/uz/directions/check-up', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main').getByText(fixture.name).first()).toBeVisible();

      await page.goto('/uz/directions/oncology', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main').getByText(fixture.name)).toHaveCount(0);
    } finally {
      await cleanupEntity(req, 'clinics', clinicId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T3-09 (F14+F8) Admin Settings (team_visible=false) -> About page Team hidden & restored', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    let original: Record<string, unknown> | null = null;
    try {
      await loginViaAPI(req);
      const settingsRes = await getSettings(req);
      expect(settingsRes.status).toBe(200);
      original = extractSettingsObject(settingsRes.data);
      const hideRes = await updateSettings(req, {
        ...original,
        teamVisible: false,
        team_visible: false,
      });
      expect(hideRes.status).toBe(200);

      await page.goto('/uz/about', { waitUntil: 'domcontentloaded' });
      await expect(
        page.locator('main h2, main h3').filter({ hasText: /Bizning jamoamiz|Jamoa/i })
      ).toHaveCount(0);

      const restoreRes = await updateSettings(req, {
        ...original,
        teamVisible: true,
        team_visible: true,
      });
      expect(restoreRes.status).toBe(200);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await expect(
        page.locator('main h2, main h3').filter({ hasText: /Bizning jamoamiz|Jamoa/i }).first()
      ).toBeVisible();
    } finally {
      await restoreSettings(req, original);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T3-10 (F14+F13+F6) WebP Upload -> Library Cover Image -> Public img & og:image', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const slug = uniqueId('t3-og');
    let articleId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const up = await uploadFile(req, 'cover.png', 'image/png', createValidPngBuffer(1200, 630));
      expect([200, 201]).toContain(up.status);
      const webpUrl = String(
        up.data.url || (up.data.data as Record<string, unknown> | undefined)?.url || ''
      );
      expect(webpUrl).toMatch(/\.webp/i);

      const created = await createEntity(
        req,
        'library',
        makeArticleFixture(slug, {}, { coverImage: webpUrl, isPublished: true })
      );
      expect([200, 201]).toContain(created.status);
      articleId = extractEntityId(created.data);
      expect(articleId).toBeTruthy();

      await page.goto(`/uz/library/${slug}`, { waitUntil: 'domcontentloaded' });
      const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect(ogImage).toContain('.webp');
    } finally {
      await cleanupEntity(req, 'library', articleId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T3-11 (F11+F12+F14) Logout revokes session for protected Admin APIs', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      await loginViaAPI(req);
      expect((await req.get('/api/admin/leads')).status()).toBe(200);

      const logoutRes = await req.post('/api/admin/auth/logout', {
        headers: { Origin: BASE_URL, Referer: `${BASE_URL}/admin` },
      });
      expect(logoutRes.status()).toBe(200);

      expect((await markLeadRead(req, 1)).status).toBe(401);
      expect((await updateSettings(req, { teamVisible: true })).status).toBe(401);
    } finally {
      await req.dispose();
    }
  });

  test('T3-12 (F10+F12+F13) XSS Stored in Lead & Article -> Sanitized in Admin Drawer & Public Detail', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const slug = uniqueId('t3-xss');
    let articleId: number | string | undefined;
    try {
      const lead = makePatientLeadPayload({ message: XSS_PAYLOADS.leadMessage });
      expect((await submitLead(req, lead, nextTestIp(10))).status).toBe(201);

      await loginViaAPI(req);
      const art = await createEntity(
        req,
        'library',
        makeArticleFixture(slug, {}, { body_uz: XSS_PAYLOADS.scriptAndImg })
      );
      expect([200, 201]).toContain(art.status);
      articleId = extractEntityId(art.data);
      expect(articleId).toBeTruthy();

      await page.goto(`/uz/library/${slug}`, { waitUntil: 'domcontentloaded' });
      expect(
        await page.evaluate(() => (window as unknown as Record<string, unknown>).__xss)
      ).toBeUndefined();

      await loginViaUI(page);
      await page.goto('/admin/leads', { waitUntil: 'domcontentloaded' });
      await page.locator('tr', { hasText: lead.name }).first().click();
      expect(
        await page.evaluate(() => (window as unknown as Record<string, unknown>).__leadXss)
      ).toBeUndefined();
    } finally {
      await cleanupEntity(req, 'library', articleId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T3-13 (F1+F9+F16) Contact Page 4-Locale Parity + 375px Responsive', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.setViewportSize({ width: 375, height: 812 });

    for (const lang of LOCALES) {
      const res = await page.goto(`/${lang}/contact`, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBe(200);
      await assertNoHorizontalOverflow(page, `375px /${lang}/contact`);
      const text = await page.locator('main').innerText();
      expect(text).toContain('KST');
      expect(text).toContain('UZT');
    }
    await expect(page.locator('main a[href*="kakao"]').first()).toBeVisible();
    errors.assertZeroErrors();
  });

  test('T3-14 (F2+F4+F10) Direction Detail Form + Floating Widget + Header LeadModal', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/en/directions/plastic-surgery', { waitUntil: 'domcontentloaded' });

    const form = page.locator('main form').first();
    const dirSelect = await advanceLeadFormToStep2(form);
    await expect(dirSelect).toHaveValue('plastic-surgery');

    await layoutLocators.headerCta(page).click();
    await expect(layoutLocators.leadModal(page)).toBeVisible();
    await layoutLocators.leadModalClose(page).click();
    await expect(layoutLocators.floatingWidgetToggle(page)).toBeVisible();

    errors.assertZeroErrors();
  });

  test('T3-15 (F6+F1+F16) Library Filtering + Locale Switch + 375px Mobile Viewport', async ({
    page,
    context,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/uz/library?category=article', { waitUntil: 'domcontentloaded' });
    await assertNoHorizontalOverflow(page, '375px /uz/library?category=article');

    const ruSwitch = layoutLocators.languageSwitcherLink(page, 'ru');
    if (!(await ruSwitch.isVisible())) {
      await layoutLocators.mobileMenuToggle(page).click();
    }
    await Promise.all([
      page.waitForURL(/\/ru\/library/, { timeout: 15_000 }),
      layoutLocators.languageSwitcherLink(page, 'ru').click(),
    ]);
    await assertNoHorizontalOverflow(page, '375px /ru/library');
    const cookies = await context.cookies();
    expect(cookies.find((c) => c.name === 'NEXT_LOCALE')?.value).toBe('ru');
    errors.assertZeroErrors();
  });

  test('T3-16 (F11+F10) Cross-Endpoint Rate Limit Independence (Lead 429 does not block Admin Login)', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    const dedicatedIp = nextTestIp(172);
    try {
      for (let i = 1; i <= 3; i++) {
        const res = await submitLead(req, makePatientLeadPayload(), dedicatedIp);
        expect(res.status).toBe(201);
      }
      const lead429 = await submitLead(req, makePatientLeadPayload(), dedicatedIp);
      expect(lead429.status).toBe(429);

      const loginRes = await adminLogin(req, ADMIN_EMAIL, ADMIN_PASSWORD, dedicatedIp);
      expect(loginRes.status).toBe(200);
    } finally {
      await req.dispose();
    }
  });

  test('T3-17 (F5+F13+F3) Admin Tariff isPopular Toggle -> Home Blok 5 & /uz/tariffs', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const tag = uniqueId('t3pop');
    const fixture = makeTariffFixture(tag, {
      isPopular: false,
      isActive: true,
      sortOrder: 0,
    });
    let tariffId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const created = await createEntity(req, 'tariffs', fixture);
      expect([200, 201]).toContain(created.status);
      tariffId = extractEntityId(created.data);
      expect(tariffId).toBeTruthy();

      const upd = await updateEntity(req, 'tariffs', tariffId!, {
        ...fixture,
        isPopular: true,
      });
      expect(upd.status).toBe(200);

      await page.goto('/uz/tariffs', { waitUntil: 'domcontentloaded' });
      const tariffCard = page
        .locator('main article, main [data-testid="tariff-card"], main div')
        .filter({ hasText: `E2E Tarif ${tag}` })
        .last();
      await expect(tariffCard).toBeVisible();
      await expect(tariffCard).toContainText(/Ommabop|Mashhur|Популярн|Popular|인기/i);

      await page.goto('/uz', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main')).toContainText(`E2E Tarif ${tag}`);
      await expect(
        page.locator('main').getByText(/Ommabop|Mashhur|Популярн|Popular|인기/i).first()
      ).toBeVisible();
    } finally {
      await cleanupEntity(req, 'tariffs', tariffId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T3-18 (F15+F2) 404 Page Does Not Leak Into /sitemap.xml & Header/Footer Intact', async ({
    page,
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      const res = await page.goto('/uz/unknown-404-route-probe', {
        waitUntil: 'domcontentloaded',
      });
      expect(res?.status()).toBe(404);
      await expect(layoutLocators.header(page)).toBeVisible();
      await expect(layoutLocators.footer(page)).toBeVisible();

      const sitemap = await getSitemapXml(req);
      expect(sitemap.text).not.toContain('unknown-404-route-probe');
    } finally {
      await req.dispose();
    }
  });
});
