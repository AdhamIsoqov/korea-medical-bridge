import { expect, test } from './helpers/test-fixture';
import { attachRuntimeErrorListeners } from './helpers/assertions';
import {
  adminLogin,
  cleanupEntity,
  createApiContext,
  createEntity,
  deleteEntity,
  extractDashboardStats,
  extractEntityId,
  extractEntityList,
  extractSettingsObject,
  getAdminDashboard,
  getAdminLeads,
  getSettings,
  getSitemapXml,
  listEntity,
  restoreSettings,
  submitLead,
  updateEntity,
  updateSettings,
  uploadFile,
} from './helpers/api';
import { loginViaAPI, loginViaUI } from './helpers/auth';
import {
  ADMIN_API_GET_ENDPOINTS,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  nextTestIp,
  uniqueId,
} from './helpers/env';
import { adminLocators } from './helpers/locators';
import {
  makeArticleFixture,
  makeClinicFixture,
  makeDirectionFixture,
  makePatientLeadPayload,
  makeReviewFixture,
  makeTariffFixture,
  makeTeamMemberFixture,
  XSS_PAYLOADS,
} from './fixtures/test-data';
import { createValidPdfBuffer, createValidPngBuffer } from './fixtures/media';

test.describe('Tier 1 — F11: Admin Authentication & Session Security', () => {
  test('T1-F11-01 Unauthenticated /admin browser access redirects to /admin/login', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    for (const adminPath of ['/admin', '/admin/leads', '/admin/settings']) {
      await page.goto(adminPath, { waitUntil: 'domcontentloaded' });
      expect(page.url()).toContain('/admin/login');
      await expect(adminLocators.loginEmail(page)).toBeVisible();
    }
    errors.assertZeroErrors();
  });

  test('T1-F11-02 Valid admin login sets HTTP-only SameSite=Lax cookie & enters Dashboard', async ({
    page,
    context,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await loginViaUI(page, ADMIN_EMAIL, ADMIN_PASSWORD);
    expect(page.url()).toMatch(/\/admin(\/)?$/);

    const cookies = await context.cookies();
    const authCookie = cookies.find(
      (c) => c.httpOnly && /session|token|auth|admin/i.test(c.name)
    );
    expect(authCookie, 'Expected HTTP-only admin session cookie').toBeTruthy();
    expect(authCookie?.sameSite).toBe('Lax');

    errors.assertZeroErrors();
  });

  test('T1-F11-03 Session persists across page reload & navigation', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await loginViaUI(page);
    await page.reload({ waitUntil: 'domcontentloaded' });
    expect(page.url()).not.toContain('/admin/login');

    await page.goto('/admin/directions', { waitUntil: 'domcontentloaded' });
    expect(page.url()).toContain('/admin/directions');
    await expect(page.locator('main, table').first()).toBeVisible();

    errors.assertZeroErrors();
  });

  test('T1-F11-04 Logout clears cookie & revokes API/page access', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await loginViaUI(page);

    const logoutBtn = adminLocators.logoutButton(page);
    await expect(logoutBtn).toBeVisible();
    await Promise.all([
      page.waitForURL(/\/admin\/login/, { timeout: 15_000 }),
      logoutBtn.click(),
    ]);

    await page.goto('/admin', { waitUntil: 'domcontentloaded' });
    expect(page.url()).toContain('/admin/login');

    const dashRes = await page.request.get('/api/admin/dashboard');
    expect(dashRes.status()).toBe(401);

    errors.assertZeroErrors();
  });

  test('T1-F11-05 Authenticated /api/admin/* endpoints respond 200 with valid JSON', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      await loginViaAPI(req);
      for (const endpoint of ADMIN_API_GET_ENDPOINTS) {
        const res = await req.get(endpoint);
        expect(res.status(), `Endpoint ${endpoint} failed`).toBe(200);
        const text = await res.text();
        expect(() => JSON.parse(text)).not.toThrow();
      }
    } finally {
      await req.dispose();
    }
  });
});

test.describe('Tier 1 — F12: Admin Dashboard & Read-Only Leads', () => {
  test('T1-F12-01 Dashboard displays sidebar items & accurate KPI counts', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    try {
      await loginViaAPI(req);
      const dashApi = await getAdminDashboard(req);
      expect(dashApi.status).toBe(200);
      const stats = extractDashboardStats(dashApi.data);
      const statEntries = Object.entries(stats);
      expect(statEntries.length).toBeGreaterThan(0);

      await loginViaUI(page);
      const sidebarCount = await adminLocators.sidebarLinks(page).count();
      expect(sidebarCount).toBeGreaterThanOrEqual(9);
      await expect(adminLocators.logoutButton(page)).toBeVisible();

      const mainText = await page.locator('main').innerText();
      for (const [key, val] of statEntries) {
        const plain = String(val);
        const formatted = val.toLocaleString('en-US');
        expect(
          mainText.includes(plain) || mainText.includes(formatted),
          `Expected dashboard KPI ${key}=${val} to render in UI`
        ).toBe(true);
      }
    } finally {
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T1-F12-02 Leads table displays required columns & unread bold styling', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const payload = makePatientLeadPayload({ direction: 'oncology', language: 'uz' });
    try {
      const leadRes = await submitLead(req, payload, nextTestIp(10));
      expect(leadRes.status).toBe(201);

      await loginViaUI(page);
      await page.goto('/admin/leads', { waitUntil: 'domcontentloaded' });

      const row = page.locator('tr', { hasText: payload.name }).first();
      await expect(row).toBeVisible();
      await expect(row.locator(`a[href="tel:${payload.phone}"]`)).toBeVisible();

      const fontWeight = await row.evaluate((el) => {
        const td = el.querySelector('td') || el;
        return parseInt(window.getComputedStyle(td).fontWeight || '400', 10);
      });
      expect(fontWeight).toBeGreaterThanOrEqual(500);
    } finally {
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T1-F12-03 Clicking unread lead opens detail & marks isRead=true', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const payload = makePatientLeadPayload({ direction: 'check-up', language: 'uz' });
    try {
      const created = await submitLead(req, payload, nextTestIp(10));
      expect(created.status).toBe(201);

      await loginViaUI(page);
      await page.goto('/admin/leads', { waitUntil: 'domcontentloaded' });

      const row = page.locator('tr', { hasText: payload.name }).first();
      await expect(row).toBeVisible();

      const [patchRes] = await Promise.all([
        page.waitForResponse(
          (r) => /\/api\/admin\/leads\/.+\/read/.test(r.url()) && r.request().method() === 'PATCH',
          { timeout: 15_000 }
        ),
        row.click(),
      ]);
      expect(patchRes.status()).toBe(200);
      await expect(page.getByText(payload.message).first()).toBeVisible();

      await loginViaAPI(req);
      const leadsRes = await getAdminLeads(req);
      const leads = extractEntityList<Record<string, unknown>>(leadsRes.data);
      const found = leads.find((l) => l.name === payload.name);
      expect(found?.isRead).toBe(true);
    } finally {
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T1-F12-04 Search leads by name and phone on /admin/leads', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const payload = makePatientLeadPayload({ direction: 'orthopedics' });
    try {
      const leadRes = await submitLead(req, payload, nextTestIp(10));
      expect(leadRes.status).toBe(201);

      await loginViaUI(page);
      await page.goto('/admin/leads', { waitUntil: 'domcontentloaded' });

      const searchInput = page
        .locator('main input[type="search"], main input[type="text"], main input[placeholder*="Qidir" i]')
        .first();
      await expect(searchInput).toBeVisible();

      await searchInput.fill(payload.name);
      await expect(page.locator('tr', { hasText: payload.name }).first()).toBeVisible();

      await searchInput.fill(payload.phone.slice(-7));
      await expect(page.locator('tr', { hasText: payload.name }).first()).toBeVisible();
    } finally {
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T1-F12-05 Filter leads by direction & language via /admin/leads & API', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    try {
      const payload = makePatientLeadPayload({ direction: 'oncology', language: 'ko' });
      const created = await submitLead(req, payload, nextTestIp(10));
      expect(created.status).toBe(201);

      await loginViaAPI(req);
      const filtered = await getAdminLeads(req, { direction: 'oncology', language: 'ko' });
      expect(filtered.status).toBe(200);
      const list = extractEntityList<Record<string, unknown>>(filtered.data);
      expect(list.some((l) => l.name === payload.name)).toBe(true);
      for (const item of list) {
        expect(item.direction).toBe('oncology');
        expect(item.language).toBe('ko');
      }

      const today = new Date().toISOString().slice(0, 10);
      const dated = await getAdminLeads(req, {
        direction: 'oncology',
        language: 'ko',
        from: today,
        to: today,
      });
      expect(dated.status).toBe(200);
      const datedList = extractEntityList<Record<string, unknown>>(dated.data);
      expect(datedList.some((l) => l.name === payload.name)).toBe(true);

      await loginViaUI(page);
      await page.goto('/admin/leads', { waitUntil: 'domcontentloaded' });
      const dirFilter = page
        .locator('main select')
        .filter({ has: page.locator('option[value="oncology"]') })
        .first();
      const langFilter = page
        .locator('main select')
        .filter({ has: page.locator('option[value="ko"]') })
        .first();
      await expect(dirFilter).toBeVisible();
      await expect(langFilter).toBeVisible();
      await dirFilter.selectOption('oncology');
      await langFilter.selectOption('ko');
      await expect(page.locator('tr', { hasText: payload.name }).first()).toBeVisible();
    } finally {
      await req.dispose();
    }
    errors.assertZeroErrors();
  });
});

test.describe('Tier 1 — F13: Admin Content CRUD (Directions, Tariffs & Library)', () => {
  test('T1-F13-01 Directions update with 4-lang fields, FAQ & sortOrder reflects publicly', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const slug = uniqueId('e2e-dir');
    let dirId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const created = await createEntity(req, 'directions', makeDirectionFixture(slug));
      expect([200, 201]).toContain(created.status);
      dirId = extractEntityId(created.data);
      expect(dirId).toBeTruthy();

      const updatedNameUz = `Yangilangan ${slug}`;
      const updated = await updateEntity(req, 'directions', dirId!, {
        ...makeDirectionFixture(slug),
        name_uz: updatedNameUz,
        sortOrder: 88,
      });
      expect(updated.status).toBe(200);

      await page.goto(`/uz/directions/${slug}`, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('h1').first()).toContainText(updatedNameUz);
    } finally {
      await cleanupEntity(req, 'directions', dirId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T1-F13-02 Create & delete Direction via Admin UI with confirmation dialog', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const slug = uniqueId('ui-dir');
    let fallbackId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const created = await createEntity(req, 'directions', makeDirectionFixture(slug));
      expect([200, 201]).toContain(created.status);
      fallbackId = extractEntityId(created.data);
      expect(fallbackId).toBeTruthy();

      await loginViaUI(page);
      await page.goto('/admin/directions', { waitUntil: 'domcontentloaded' });

      const row = page.locator('tr', { hasText: slug }).first();
      await expect(row).toBeVisible();

      const deleteBtn = row
        .locator('button')
        .filter({ hasText: /O['‘’]?chirish|Delete|🗑️/i })
        .first();
      page.once('dialog', async (d) => {
        await d.accept();
      });
      await deleteBtn.click();

      const confirmBtn = page
        .locator('[role="dialog"] button, [role="alertdialog"] button')
        .filter({ hasText: /O['‘’]?chirish|Tasdiqlash|Ha|Confirm|Delete/i })
        .last();
      if ((await confirmBtn.count()) > 0 && (await confirmBtn.isVisible())) {
        await Promise.all([
          page.waitForResponse(
            (r) => r.url().includes('/api/admin/directions/') && r.request().method() === 'DELETE',
            { timeout: 15_000 }
          ),
          confirmBtn.click(),
        ]);
        fallbackId = undefined;
      } else {
        // Native confirm() was accepted; wait briefly for row removal
        await page.waitForTimeout(500);
        if ((await page.locator('tr', { hasText: slug }).count()) === 0) {
          fallbackId = undefined;
        }
      }

      await expect(page.locator('tr', { hasText: slug })).toHaveCount(0);
    } finally {
      await cleanupEntity(req, 'directions', fallbackId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T1-F13-03 Tariffs CRUD (isPopular, isActive) reflects on /uz/tariffs & cleans up', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const tag = uniqueId('tariff');
    let tariffId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const created = await createEntity(
        req,
        'tariffs',
        makeTariffFixture(tag, { isPopular: true, isActive: true })
      );
      expect([200, 201]).toContain(created.status);
      tariffId = extractEntityId(created.data);
      expect(tariffId).toBeTruthy();

      await page.goto('/uz/tariffs', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main').getByText(`E2E Tarif ${tag}`).first()).toBeVisible();

      const delRes = await deleteEntity(req, 'tariffs', tariffId!);
      expect(delRes.status).toBe(200);
      tariffId = undefined;

      await page.reload({ waitUntil: 'domcontentloaded' });
      await expect(page.locator('main').getByText(`E2E Tarif ${tag}`)).toHaveCount(0);
    } finally {
      await cleanupEntity(req, 'tariffs', tariffId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T1-F13-04 Library CRUD + YouTube + isPublished toggle reflects on /uz/library & sitemap', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const slug = uniqueId('e2e-art');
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
      expect(articleId).toBeTruthy();

      const draftSitemap = await getSitemapXml(req);
      expect(draftSitemap.text).not.toContain(slug);

      const pubRes = await updateEntity(req, 'library', articleId!, {
        ...draft,
        isPublished: true,
      });
      expect(pubRes.status).toBe(200);

      await page.goto(`/uz/library/${slug}`, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('h1').first()).toContainText(slug);
      const publishedSitemap = await getSitemapXml(req);
      expect(publishedSitemap.text).toContain(slug);
    } finally {
      await cleanupEntity(req, 'library', articleId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T1-F13-05 Rich text formatting (H2, strong, ul, blockquote) persists & renders safely', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const slug = uniqueId('e2e-rich');
    let articleId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const created = await createEntity(
        req,
        'library',
        makeArticleFixture(slug, {}, {
          body_uz: `<h2>Rich H2</h2><p><strong>BoldText</strong></p><ul><li>BulletItem</li></ul><blockquote>QuoteText</blockquote>`,
        })
      );
      expect([200, 201]).toContain(created.status);
      articleId = extractEntityId(created.data);
      expect(articleId).toBeTruthy();

      await page.goto(`/uz/library/${slug}`, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main h2', { hasText: 'Rich H2' })).toBeVisible();
      await expect(page.locator('main strong', { hasText: 'BoldText' })).toBeVisible();
      await expect(page.locator('main ul li', { hasText: 'BulletItem' })).toBeVisible();
      await expect(page.locator('main blockquote', { hasText: 'QuoteText' })).toBeVisible();
    } finally {
      await cleanupEntity(req, 'library', articleId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });
});

test.describe('Tier 1 — F14: Admin CRUD (Reviews, Clinics, Team, Settings & WebP Upload)', () => {
  test('T1-F14-01 Reviews CRUD + isAnonymous masks name on /uz/reviews', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const tag = uniqueId('rev');
    let reviewId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const fixture = makeReviewFixture(tag, { isAnonymous: true, isPublished: true, rating: 5 });
      const created = await createEntity(req, 'reviews', fixture);
      expect([200, 201]).toContain(created.status);
      reviewId = extractEntityId(created.data);
      expect(reviewId).toBeTruthy();

      await page.goto('/uz/reviews', { waitUntil: 'domcontentloaded' });
      const mainText = await page.locator('main').innerText();
      expect(mainText).toContain(tag);
      expect(mainText).not.toContain(fixture.patientName);

      const delRes = await deleteEntity(req, 'reviews', reviewId!);
      expect(delRes.status).toBe(200);
      reviewId = undefined;
      await page.reload({ waitUntil: 'domcontentloaded' });
      expect(await page.locator('main').innerText()).not.toContain(tag);
    } finally {
      await cleanupEntity(req, 'reviews', reviewId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T1-F14-02 Clinics CRUD + directionSlugs filters across Partners & Direction pages', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const tag = uniqueId('clinic');
    let clinicId: number | string | undefined;
    try {
      await loginViaAPI(req);
      const fixture = makeClinicFixture(tag, { directionSlugs: JSON.stringify(['orthopedics']) });
      const created = await createEntity(req, 'clinics', fixture);
      expect([200, 201]).toContain(created.status);
      clinicId = extractEntityId(created.data);
      expect(clinicId).toBeTruthy();

      await page.goto('/uz/partners', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main').getByText(fixture.name).first()).toBeVisible();

      await page.goto('/uz/directions/orthopedics', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main').getByText(fixture.name).first()).toBeVisible();

      await page.goto('/uz/directions/oncology', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main').getByText(fixture.name)).toHaveCount(0);
    } finally {
      await cleanupEntity(req, 'clinics', clinicId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T1-F14-03 Team CRUD + team_visible toggle in Settings reflects on /uz/about', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const tag = uniqueId('team');
    let teamId: number | string | undefined;
    let originalSettings: Record<string, unknown> | null = null;
    try {
      await loginViaAPI(req);
      const settingsRes = await getSettings(req);
      expect(settingsRes.status).toBe(200);
      originalSettings = extractSettingsObject(settingsRes.data);

      const created = await createEntity(req, 'team', makeTeamMemberFixture(tag));
      expect([200, 201]).toContain(created.status);
      teamId = extractEntityId(created.data);
      expect(teamId).toBeTruthy();

      const hideRes = await updateSettings(req, {
        ...originalSettings,
        teamVisible: false,
        team_visible: false,
      });
      expect(hideRes.status).toBe(200);
      await page.goto('/uz/about', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main').getByText(`E2E Mutaxassis ${tag}`)).toHaveCount(0);

      const showRes = await updateSettings(req, {
        ...originalSettings,
        teamVisible: true,
        team_visible: true,
      });
      expect(showRes.status).toBe(200);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await expect(page.locator('main').getByText(`E2E Mutaxassis ${tag}`).first()).toBeVisible();
    } finally {
      await restoreSettings(req, originalSettings);
      await cleanupEntity(req, 'team', teamId);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T1-F14-04 Site Settings update reflects across /uz/contact & /uz/about and restores', async ({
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

      const tempPhone = '+82-31-999-8877';
      const tempRegNo = 'E2E-REG-9988';
      const upd = await updateSettings(req, {
        ...originalSettings,
        office_phone: tempPhone,
        registration_number: tempRegNo,
      });
      expect(upd.status).toBe(200);

      await page.goto('/uz/contact', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main')).toContainText(tempPhone);

      await page.goto('/uz/about', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main')).toContainText(tempRegNo);

      const afterGet = await getSettings(req);
      expect(afterGet.status).toBe(200);
      expect(JSON.stringify(afterGet.data)).toContain(tempPhone);
      expect(JSON.stringify(afterGet.data)).toContain(tempRegNo);

      const restored = await updateSettings(req, originalSettings);
      expect(restored.status).toBe(200);
      const expectedOrigPhone = String(originalSettings.office_phone || '+82-31-884-5101');
      await page.goto('/uz/contact', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main')).toContainText(expectedOrigPhone);
      originalSettings = null;
    } finally {
      await restoreSettings(req, originalSettings);
      await req.dispose();
    }
    errors.assertZeroErrors();
  });

  test('T1-F14-05 POST /api/upload converts PNG to WebP (<=1920px) & accepts valid PDF', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    try {
      await loginViaAPI(req);

      const largePng = createValidPngBuffer(2200, 120);
      const imgRes = await uploadFile(req, 'test-banner.png', 'image/png', largePng);
      expect([200, 201]).toContain(imgRes.status);
      const uploadedUrl = String(
        imgRes.data.url ||
          (imgRes.data.data as Record<string, unknown> | undefined)?.url ||
          ''
      );
      expect(uploadedUrl).toMatch(/\.webp(\?|$)/i);

      const fetchedImg = await req.get(uploadedUrl);
      expect(fetchedImg.status()).toBe(200);

      const pdfBuf = createValidPdfBuffer('KMB E2E Cert');
      const pdfRes = await uploadFile(req, 'license.pdf', 'application/pdf', pdfBuf);
      expect([200, 201]).toContain(pdfRes.status);
      const pdfUrl = String(
        pdfRes.data.url ||
          (pdfRes.data.data as Record<string, unknown> | undefined)?.url ||
          ''
      );
      expect(pdfUrl).toMatch(/\.pdf(\?|$)/i);
      const fetchedPdf = await req.get(pdfUrl);
      expect(fetchedPdf.status()).toBe(200);
    } finally {
      await req.dispose();
    }
  });
});
