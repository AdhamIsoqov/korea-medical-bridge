import { expect, test } from './helpers/test-fixture';
import {
  attachRuntimeErrorListeners,
  assertNoHorizontalOverflow,
} from './helpers/assertions';
import { BASE_URL, LOCALES, Locale } from './helpers/env';
import { formLocators, layoutLocators } from './helpers/locators';

test.describe('Tier 1 — F1: 4-Language Routing, Locale Redirect & Fallback', () => {
  test('T1-F1-01 Direct access to all 4 locale homepages', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    const expectedHeadings: Record<Locale, RegExp> = {
      uz: /Sog['‘’]?lig['‘’]?ingiz|Koreya|Korea Medical Bridge/i,
      ru: /Спланируйте|Над[её]жный мост|Коре/i,
      en: /Plan Your Medical|Your Health|Korea/i,
      ko: /대한민국.*의료|한국 의료|건강을|진료/i,
    };

    for (const lang of LOCALES) {
      const response = await page.goto(`/${lang}`, { waitUntil: 'domcontentloaded' });
      expect(response?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      const h1 = page.locator('h1').first();
      await expect(h1).toBeVisible();
      const h1Text = (await h1.innerText()).trim();
      expect(h1Text.length).toBeGreaterThan(5);
      expect(h1Text).toMatch(expectedHeadings[lang]);
    }

    errors.assertZeroErrors();
  });

  test('T1-F1-02 Root / redirect priority: NEXT_LOCALE cookie overrides Accept-Language', async ({
    playwright,
  }) => {
    const req = await playwright.request.newContext({
      baseURL: BASE_URL,
      extraHTTPHeaders: {
        Cookie: 'NEXT_LOCALE=ko',
        'Accept-Language': 'ru-RU,ru;q=0.9',
      },
    });
    try {
      const res = await req.get('/', { maxRedirects: 0 });
      expect([307, 302, 308]).toContain(res.status());
      const location = res.headers()['location'] || '';
      expect(location).toMatch(/\/ko(\/|$|\?)/);
    } finally {
      await req.dispose();
    }
  });

  test('T1-F1-03 Root / redirect priority: first visit opens /en regardless of Accept-Language', async ({
    playwright,
  }) => {
    const ruReq = await playwright.request.newContext({
      baseURL: BASE_URL,
      extraHTTPHeaders: { 'Accept-Language': 'ru-RU,ru;q=0.9' },
    });
    const frReq = await playwright.request.newContext({
      baseURL: BASE_URL,
      extraHTTPHeaders: { 'Accept-Language': 'fr-FR,fr;q=0.9' },
    });
    try {
      const ruRes = await ruReq.get('/', { maxRedirects: 0 });
      expect([307, 302, 308]).toContain(ruRes.status());
      expect(ruRes.headers()['location'] || '').toMatch(/\/en(\/|$|\?)/);

      const frRes = await frReq.get('/', { maxRedirects: 0 });
      expect([307, 302, 308]).toContain(frRes.status());
      expect(frRes.headers()['location'] || '').toMatch(/\/en(\/|$|\?)/);
    } finally {
      await ruReq.dispose();
      await frReq.dispose();
    }
  });

  test('T1-F1-04 LanguageSwitcher preserves deep path & sets 1-year NEXT_LOCALE cookie', async ({
    page,
    context,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/directions/oncology', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'uz');

    const ruSwitch = layoutLocators.languageSwitcherLink(page, 'ru');
    await expect(ruSwitch).toBeVisible();
    await Promise.all([
      page.waitForURL(/\/ru\/directions\/oncology/, { timeout: 15_000 }),
      ruSwitch.click(),
    ]);

    await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
    await expect(page.locator('h1').first()).toBeVisible();

    const cookies = await context.cookies();
    const localeCookie = cookies.find((c) => c.name === 'NEXT_LOCALE');
    expect(localeCookie, 'Expected NEXT_LOCALE cookie to be set').toBeTruthy();
    expect(localeCookie!.value).toBe('ru');
    // 1-year persistence check (allow >= 300 days in seconds from now)
    expect(localeCookie!.expires, 'NEXT_LOCALE must have persistent 1-year expiry').toBeGreaterThan(0);
    const nowSec = Math.floor(Date.now() / 1000);
    expect(localeCookie!.expires - nowSec).toBeGreaterThan(25_000_000);

    errors.assertZeroErrors();
  });

  test('T1-F1-05 Localized date formatting across all 4 locales', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    const dateRegexMap: Record<Locale, RegExp> = {
      uz: /\d{1,2}\s+[a-z'‘’]+,\s+20\d{2}/i,
      ru: /\d{1,2}\s+[а-яё]+\s+20\d{2}/i,
      en: /[A-Z][a-z]{2}\s+\d{1,2},\s+20\d{2}/,
      ko: /20\d{2}년\s+\d{1,2}월\s+\d{1,2}일/,
    };
    const reviewDateRegexMap: Record<Locale, RegExp> = {
      uz: /(?:\d{1,2}\s+)?(?:yanvar|fevral|mart|aprel|may|iyun|iyul|avgust|sentabr|oktabr|noyabr|dekabr)\s*,?\s*20\d{2}/i,
      ru: /(?:\d{1,2}\s+)?(?:январ[ья]|феврал[ья]|марта?|апрел[ья]|май|мая|июн[ья]|июл[ья]|августа?|сентябр[ья]|октябр[ья]|ноябр[ья]|декабр[ья])\s+20\d{2}/i,
      en: /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(?:\d{1,2},\s+)?20\d{2}/,
      ko: /20\d{2}년\s+\d{1,2}월(?:\s+\d{1,2}일)?/,
    };

    for (const lang of LOCALES) {
      await page.goto(`/${lang}/library`, { waitUntil: 'domcontentloaded' });
      const bodyText = await page.locator('main').innerText();
      expect(bodyText).not.toMatch(/Invalid Date/i);
      expect(bodyText).toMatch(dateRegexMap[lang]);

      await page.goto(`/${lang}/reviews`, { waitUntil: 'domcontentloaded' });
      const reviewText = await page.locator('main').innerText();
      expect(reviewText).not.toMatch(/Invalid Date/i);
      expect(reviewText).toMatch(reviewDateRegexMap[lang]);
    }

    errors.assertZeroErrors();
  });
});

test.describe('Tier 1 — F2: Global Layout Shell, Floating Widget, LeadModal & Errors', () => {
  test('T1-F2-01 Header structure & 7 navigation links at 1440x900', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/uz', { waitUntil: 'domcontentloaded' });

    const header = layoutLocators.header(page);
    await expect(header).toBeVisible();

    const navLinks = layoutLocators.headerNavLinks(page);
    const count = await navLinks.count();
    expect(count).toBeGreaterThanOrEqual(7);

    const hrefs = await navLinks.evaluateAll((els) =>
      els.map((el) => el.getAttribute('href') || '')
    );
    for (const expectedSeg of ['/uz', '/uz/directions', '/uz/tariffs', '/uz/library', '/uz/reviews', '/uz/about', '/uz/contact']) {
      expect(hrefs.some((h) => h === expectedSeg || h.endsWith(expectedSeg))).toBe(true);
    }

    for (const lang of LOCALES) {
      await expect(layoutLocators.languageSwitcherLink(page, lang)).toBeVisible();
    }
    await expect(layoutLocators.headerCta(page)).toBeVisible();

    errors.assertZeroErrors();
  });

  test('T1-F2-02 Mobile hamburger menu < 768px reveals nav links and navigates', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/uz', { waitUntil: 'domcontentloaded' });
    await assertNoHorizontalOverflow(page, 'mobile header /uz');

    const toggle = layoutLocators.mobileMenuToggle(page);
    await expect(toggle).toBeVisible();
    await toggle.click();

    const tariffsLink = page.locator('a[href="/uz/tariffs"], a[href$="/uz/tariffs"]').first();
    await expect(tariffsLink).toBeVisible();
    await Promise.all([
      page.waitForURL(/\/uz\/tariffs/, { timeout: 15_000 }),
      tariffsLink.click(),
    ]);
    await expect(page.locator('h1').first()).toBeVisible();

    errors.assertZeroErrors();
  });

  test('T1-F2-03 Footer 3 columns, links & 4-lang Medical Disclaimer', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    const disclaimerPattern: Record<Locale, RegExp> = {
      uz: /ma['‘’]?lumot|tibbiy maslahat|shifokor/i,
      ru: /информационн|медицинск|консультаци/i,
      en: /informational|medical advice|physician|doctor/i,
      ko: /정보 제공|의료|전문의/i,
    };

    for (const lang of LOCALES) {
      await page.goto(`/${lang}`, { waitUntil: 'domcontentloaded' });
      const footer = layoutLocators.footer(page);
      await expect(footer).toBeVisible();

      await expect(footer.locator(`a[href*="/${lang}/privacy"]`).first()).toBeVisible();
      await expect(footer.locator(`a[href*="/${lang}/partners"]`).first()).toBeVisible();

      const footerText = await footer.innerText();
      expect(footerText).toContain('+82-31-884-5101');
      expect(footerText).toContain('+82-10-6780-5101');
      expect(footerText).toMatch(/K-Travel Agency|Korea Medical Bridge/i);
      expect(footerText).toMatch(disclaimerPattern[lang]);
    }

    errors.assertZeroErrors();
  });

  test('T1-F2-04 Floating Widget fixed positioning & messenger accordion', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => window.scrollTo(0, 1200));

    const widgetBtn = layoutLocators.floatingWidgetToggle(page);
    await expect(widgetBtn).toBeVisible();

    const pos = await widgetBtn.evaluate((el) => {
      let cur: HTMLElement | null = el as HTMLElement;
      while (cur) {
        const st = window.getComputedStyle(cur);
        if (st.position === 'fixed') {
          return { position: st.position, zIndex: Number(st.zIndex) || 0 };
        }
        cur = cur.parentElement;
      }
      return { position: 'static', zIndex: 0 };
    });
    expect(pos.position).toBe('fixed');
    expect(pos.zIndex).toBeGreaterThanOrEqual(50);

    await widgetBtn.click();
    await expect(page.locator('a[href*="t.me"], a[href^="tg://"]').last()).toBeVisible();
    await expect(page.locator('a[href*="wa.me"]').last()).toBeVisible();

    errors.assertZeroErrors();
  });

  test('T1-F2-05 LeadModal open, 2-step display & close controls', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/about', { waitUntil: 'domcontentloaded' });

    const cta = layoutLocators.headerCta(page);
    await cta.click();

    const modal = layoutLocators.leadModal(page);
    await expect(modal).toBeVisible();
    await expect(formLocators.nameInput(modal)).toBeVisible();
    await expect(formLocators.phoneInput(modal)).toBeVisible();

    const dialogPanel = modal.locator('> div').first();
    const box = (await dialogPanel.boundingBox()) ?? (await modal.boundingBox());
    expect(box).not.toBeNull();
    expect(box!.width).toBeLessThanOrEqual(560);

    const closeBtn = layoutLocators.leadModalClose(page);
    await closeBtn.click();
    await expect(modal).toBeHidden();

    // Reopen and close via Escape
    await cta.click();
    await expect(modal).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();

    errors.assertZeroErrors();
  });
});
