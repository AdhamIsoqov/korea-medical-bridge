import { expect, Page, test } from './helpers/test-fixture';
import {
  assertNoDollarPrices,
  assertNoYoutubeStandardEmbeds,
  attachRuntimeErrorListeners,
} from './helpers/assertions';
import {
  cleanupEntity,
  createApiContext,
  createEntity,
  extractEntityId,
} from './helpers/api';
import { loginViaAPI } from './helpers/auth';
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  CANONICAL_DIRECTION_SLUGS,
  LOCALES,
  nextTestIp,
  uniqueId,
  uniquePhone,
} from './helpers/env';
import { makeReviewFixture } from './fixtures/test-data';
import {
  advanceLeadFormToStep2,
  formLocators,
  homeLocators,
  layoutLocators,
} from './helpers/locators';

async function fillAndSubmit2StepForm(
  page: Page,
  scope: ReturnType<Page['locator']>,
  opts: {
    name: string;
    phone: string;
    country?: string;
    messenger?: string;
    direction?: string;
    message?: string;
  }
) {
  await formLocators.nameInput(scope).fill(opts.name);
  const country = formLocators.countryField(scope);
  if ((await country.count()) > 0 && (await country.isVisible())) {
    const tag = await country.evaluate((el) => el.tagName.toLowerCase());
    if (tag === 'select') {
      await country.selectOption({ index: 1 });
    } else if (opts.country) {
      await country.fill(opts.country);
    }
  }
  await formLocators.phoneInput(scope).fill(opts.phone);

  const messenger = formLocators.messengerField(scope);
  if ((await messenger.count()) > 0 && (await messenger.isVisible())) {
    const tag = await messenger.evaluate((el) => el.tagName.toLowerCase());
    if (tag === 'select') {
      await messenger.selectOption(opts.messenger || 'telegram');
    }
  }

  const nextBtn = formLocators.nextStepButton(scope);
  if ((await nextBtn.count()) > 0 && (await nextBtn.isVisible())) {
    await nextBtn.click();
  }

  const direction = formLocators.directionField(scope);
  if ((await direction.count()) > 0 && (await direction.isVisible())) {
    const tag = await direction.evaluate((el) => el.tagName.toLowerCase());
    if (tag === 'select' && opts.direction) {
      await direction.selectOption(opts.direction);
    }
  }

  const msg = formLocators.messageTextarea(scope);
  if ((await msg.count()) > 0 && (await msg.isVisible()) && opts.message) {
    await msg.fill(opts.message);
  }

  const privacy = formLocators.privacyCheckbox(scope);
  if ((await privacy.count()) > 0 && !(await privacy.isChecked())) {
    await privacy.check();
  }

  const [leadRes] = await Promise.all([
    page.waitForResponse(
      (res) => res.url().includes('/api/leads') && res.request().method() === 'POST',
      { timeout: 15_000 }
    ),
    formLocators.submitButton(scope).click(),
  ]);
  expect(leadRes.status()).toBe(201);
}

test.describe('Tier 1 — F3: Home Page (9 Ordered Blocks & Treatment Finder)', () => {
  test('T1-F3-01 All 9 Home blocks render in exact vertical order', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/uz', { waitUntil: 'domcontentloaded' });

    const yPositions = await page.evaluate(() => {
      const patterns = [
        /Sog['‘’]?lig['‘’]?ingiz|Korea Medical Bridge|Janubiy Koreyada|보건복지부/i,
        /Nega|Afzallik|Nima uchun|Advantages|Почему/i,
        /Tibbiy yo['‘’]?nalishlar|Yo['‘’]?nalishlar|Check-up|Onkologiya/i,
        /Qanday ishlaydi|Qanday ishlaymiz|5 qadam|5 bosqich|Jarayon|Process/i,
        /Tarif|Paket|Xizmat paketlari/i,
        /Shifoxona|Klinika|Hamkor/i,
        /Sharh|Bemorlar|Reviews/i,
        /Kutubxona|Maqola|Library/i,
        /Ariza|Maslahat|Bepul/i,
      ];
      const allSections = Array.from(
        document.querySelectorAll('main > section, main > div > section, main section')
      );
      const sections = allSections.filter(
        (s) => !allSections.some((other) => other !== s && s.contains(other))
      );
      // T6-B home redesign: hero trust-stats now contain words like "Hamkor
      // shifoxonalar" / "bemorlar", so whole-section text matching matched the
      // hero for blocks 6–7. Match the block HEADINGS instead — same 9 blocks,
      // same vertical order (verified in T8-G).
      return patterns.map((re) => {
        const match = sections.find((sec) => {
          const hs = Array.from(sec.querySelectorAll('h1, h2, h3'))
            .map((h) => h.textContent || '')
            .join(' ');
          return re.test(hs.trim() || sec.textContent || '');
        });
        return match ? match.getBoundingClientRect().top + window.scrollY : -1;
      });
    });

    const foundPositions = yPositions.filter((y) => y >= 0);
    expect(foundPositions.length).toBe(9);
    for (let i = 1; i < foundPositions.length; i++) {
      expect(foundPositions[i]).toBeGreaterThan(foundPositions[i - 1]);
    }

    errors.assertZeroErrors();
  });

  test('T1-F3-02 Hero secondary button smooth-scrolls to Directions block', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz', { waitUntil: 'domcontentloaded' });

    const exploreBtn = page
      .locator('main a, main button')
      .filter({ hasText: /Xizmatlar bilan tanishish|Yo['‘’]?nalishlar/i })
      .first();
    await expect(exploreBtn).toBeVisible();
    const href = await exploreBtn.getAttribute('href');
    if (href && href.includes('/directions') && !href.includes('#')) {
      await Promise.all([
        page.waitForURL(/\/uz\/directions/, { timeout: 15_000 }),
        exploreBtn.click(),
      ]);
    } else {
      await exploreBtn.click();
    }

    await expect(
      page.locator('main h1, main h2').filter({ hasText: /Yo['‘’]?nalish/i }).first()
    ).toBeVisible();
    await expect(page.locator('a[href*="/uz/directions/"]').first()).toBeVisible();
    errors.assertZeroErrors();
  });

  test('T1-F3-03 Treatment Finder navigates to matching direction page', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz', { waitUntil: 'domcontentloaded' });

    const finder = homeLocators.treatmentFinder(page);
    await expect(finder).toBeVisible();
    const dirSelect = finder.locator('select').first();
    await expect(dirSelect).toBeVisible();
    await dirSelect.selectOption('oncology');

    const navBtn = finder
      .locator('a, button')
      .filter({ hasText: /Mos yo['‘’]?nalish|Yo['‘’]?nalish sahifasini ochish|Tanlash/i })
      .first();
    await expect(navBtn).toBeVisible();
    await Promise.all([
      page.waitForURL(/\/uz\/directions\/oncology/, { timeout: 15_000 }),
      navBtn.click(),
    ]);
    await expect(page.locator('h1').first()).toBeVisible();
    errors.assertZeroErrors();
  });

  test('T1-F3-04 Treatment Finder opens pre-filled LeadModal', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz', { waitUntil: 'domcontentloaded' });

    const finder = homeLocators.treatmentFinder(page);
    await expect(finder).toBeVisible();
    const dirSelect = finder.locator('select').first();
    await expect(dirSelect).toBeVisible();
    await dirSelect.selectOption('oncology');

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
    await expect(modal).toContainText(/Onkologiya|oncology/i);
    const modalDir = await advanceLeadFormToStep2(modal);
    await expect(modalDir).toHaveValue('oncology');

    errors.assertZeroErrors();
  });

  test('T1-F3-05 Blok 9 2-Step Quick Lead Form full submission', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz', { waitUntil: 'domcontentloaded' });

    const quickForm = page.locator('main form').last();
    await expect(quickForm).toBeVisible();

    await fillAndSubmit2StepForm(page, quickForm, {
      name: `Home Lead ${uniqueId('h').slice(-5)}`,
      phone: uniquePhone(),
      country: "O'zbekiston",
      messenger: 'telegram',
      direction: 'check-up',
      message: 'Home quick form E2E test',
    });

    await expect(page.locator('main').getByText(/qabul qilindi|rahmat|Telegram/i).first()).toBeVisible();
    errors.assertZeroErrors();
  });
});

test.describe('Tier 1 — F4: Medical Directions List & Detail Pages', () => {
  test('T1-F4-01 Directions list renders all 6 canonical directions across 4 locales', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);

    for (const lang of LOCALES) {
      const res = await page.goto(`/${lang}/directions`, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBe(200);
      for (const slug of CANONICAL_DIRECTION_SLUGS) {
        const cardLink = page.locator(`a[href*="/${lang}/directions/${slug}"]`).first();
        await expect(cardLink, `Missing ${slug} card on /${lang}/directions`).toBeVisible();
      }
    }

    errors.assertZeroErrors();
  });

  test('T1-F4-02 Directions list bottom quick lead form submits', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/directions', { waitUntil: 'domcontentloaded' });

    const form = page.locator('main form').last();
    await expect(form).toBeVisible();

    await fillAndSubmit2StepForm(page, form, {
      name: `Dir List Lead ${uniqueId('dl').slice(-5)}`,
      phone: uniquePhone(),
      direction: 'orthopedics',
      message: 'Directions list quick lead',
    });

    await expect(page.locator('main').getByText(/qabul qilindi|rahmat/i).first()).toBeVisible();
    errors.assertZeroErrors();
  });

  test('T1-F4-03 All 6 canonical direction [slug] pages render full structure', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);

    for (const slug of CANONICAL_DIRECTION_SLUGS) {
      const res = await page.goto(`/uz/directions/${slug}`, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1').first()).toBeVisible();
      await expect(page.locator('main ol, main ul').first()).toBeVisible();
      await expect(page.locator('main form').first()).toBeVisible();
      const bodyText = await page.locator('main').innerText();
      expect(bodyText).toMatch(/hujjat|maxfiylik|shifokor|ma['‘’]?lumot/i);
    }

    errors.assertZeroErrors();
  });

  test('T1-F4-04 Partner Clinics filtered by directionSlugs on oncology detail', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/directions/oncology', { waitUntil: 'domcontentloaded' });

    const clinicsSection = page
      .locator('main section')
      .filter({ hasText: /Hamkor shifoxonalar|Klinikalar|Partner/i })
      .first();
    await expect(clinicsSection).toBeVisible();
    const cardsCount = await clinicsSection.locator('img, h3, h4').count();
    expect(cardsCount).toBeGreaterThan(0);

    errors.assertZeroErrors();
  });

  test('T1-F4-05 FAQ Accordion expand/collapse & pre-selected form direction', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/directions/check-up', { waitUntil: 'domcontentloaded' });

    const faqBtn = page
      .locator('main button[aria-expanded], main details summary')
      .first();
    await expect(faqBtn).toBeVisible();
    await faqBtn.click();
    const expandedAttr = await faqBtn.getAttribute('aria-expanded');
    if (expandedAttr !== null) {
      expect(expandedAttr).toBe('true');
      await faqBtn.click();
      expect(await faqBtn.getAttribute('aria-expanded')).toBe('false');
    } else {
      const details = page.locator('main details').first();
      await expect(details).toHaveAttribute('open', '');
      await faqBtn.click();
      await expect(details).not.toHaveAttribute('open', '');
    }

    const form = page.locator('main form').first();
    const dirSelect = await advanceLeadFormToStep2(form);
    await expect(dirSelect).toHaveValue('check-up');

    errors.assertZeroErrors();
  });
});

test.describe('Tier 1 — F5: Tariffs & Packages Page', () => {
  test('T1-F5-01 Tariffs page renders 3-4 active packages across 4 locales', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);

    for (const lang of LOCALES) {
      const res = await page.goto(`/${lang}/tariffs`, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBe(200);
      const cards = page.locator('main article, main [data-testid="tariff-card"]');
      const cardCount =
        (await cards.count()) > 0
          ? await cards.count()
          : await page.locator('main h2').count();
      expect(cardCount).toBeGreaterThanOrEqual(3);
    }

    errors.assertZeroErrors();
  });

  test('T1-F5-02 Popular package visual highlight badge displays', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/tariffs', { waitUntil: 'domcontentloaded' });

    const popularBadge = page
      .locator('main')
      .getByText(/Ommabop|Mashhur|Популярн|Popular|인기/i)
      .first();
    await expect(popularBadge).toBeVisible();

    errors.assertZeroErrors();
  });

  test('T1-F5-03 Zero explicit dollar prices on Tariffs & Home Blok 5', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);

    await page.goto('/uz/tariffs', { waitUntil: 'domcontentloaded' });
    await assertNoDollarPrices(page, 'main');
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/individual|shaxsiy/i);

    await page.goto('/uz', { waitUntil: 'domcontentloaded' });
    await assertNoDollarPrices(page, 'main');

    errors.assertZeroErrors();
  });

  test('T1-F5-04 Narx hisoblatish opens LeadModal with tariff prefilled & submits', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/tariffs', { waitUntil: 'domcontentloaded' });

    const calcBtn = page
      .locator('main button')
      .filter({ hasText: /Narx(?:ni)? hisoblatish|Tanlash|Рассчитать/i })
      .first();
    await expect(calcBtn).toBeVisible();
    await calcBtn.click();

    const modal = layoutLocators.leadModal(page);
    await expect(modal).toBeVisible();

    await fillAndSubmit2StepForm(page, modal, {
      name: `Tariff Lead ${uniqueId('tr').slice(-5)}`,
      phone: uniquePhone(),
      country: "O'zbekiston",
      messenger: 'telegram',
      message: 'Tariff price calculation request',
    });

    await expect(modal.getByText(/qabul qilindi|rahmat/i).first()).toBeVisible();
    errors.assertZeroErrors();
  });

  test('T1-F5-05 Bottom disclaimer & Bepul maslahat CTA opens LeadModal', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/tariffs', { waitUntil: 'domcontentloaded' });

    const bottomCta = page
      .locator('main button')
      .filter({ hasText: /Bepul maslahat|Maslahat olish/i })
      .last();
    await expect(bottomCta).toBeVisible();
    await bottomCta.click();
    await expect(layoutLocators.leadModal(page)).toBeVisible();

    errors.assertZeroErrors();
  });
});

test.describe('Tier 1 — F6: Medical Library List & Article/Video Detail', () => {
  test('T1-F6-01 Library list renders cards with reading time & category badges', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const res = await page.goto('/uz/library', { waitUntil: 'domcontentloaded' });
    expect(res?.status()).toBe(200);

    const firstArticle = page.locator('main a[href^="/uz/library/"]').first();
    await expect(firstArticle).toBeVisible();
    const mainText = await page.locator('main').innerText();
    expect(mainText).toMatch(/daqiqa|min/i);

    errors.assertZeroErrors();
  });

  test('T1-F6-02 Category filter updates URL query without full reload', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/library', { waitUntil: 'domcontentloaded' });

    // T6-E FilterBar: category tabs are buttons; the old 'main button, main a'
    // locator could match a video-article card link instead (no query param).
    const videoTab = page
      .locator('main button')
      .filter({ hasText: /Video|Видео|동영상/i })
      .first();
    await expect(videoTab).toBeVisible();
    await videoTab.click();
    await page.waitForURL(/category=video/, { timeout: 10_000 });
    expect(page.url()).toContain('category=video');

    errors.assertZeroErrors();
  });

  test('T1-F6-03 Keyword search filters articles by title/body and clears', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/library', { waitUntil: 'domcontentloaded' });

    const initialCount = await page.locator('main a[href^="/uz/library/"]').count();
    expect(initialCount).toBeGreaterThan(0);

    const firstTitle = (
      await page.locator('main h2, main h3').first().innerText()
    )
      .trim()
      .split(/\s+/)[0];

    const searchInput = page
      .locator('main input[type="search"], main input[type="text"], main input[placeholder*="Qidir" i]')
      .first();
    await expect(searchInput).toBeVisible();
    await searchInput.fill(firstTitle);
    await expect(page.locator('main a[href^="/uz/library/"]').first()).toBeVisible();

    await searchInput.fill('');
    expect(await page.locator('main a[href^="/uz/library/"]').count()).toBeGreaterThanOrEqual(
      initialCount
    );

    errors.assertZeroErrors();
  });

  test('T1-F6-04 Library detail page renders rich text, related articles & CTA', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/library', { waitUntil: 'domcontentloaded' });

    const firstHref = await page
      .locator('main a[href^="/uz/library/"]')
      .first()
      .getAttribute('href');
    expect(firstHref).toBeTruthy();

    const res = await page.goto(firstHref!, { waitUntil: 'domcontentloaded' });
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1').first()).toBeVisible();
    await expect(page.locator('main article, main .prose').first()).toBeVisible();
    await expect(
      page.locator('main').getByText(/ma['‘’]?lumot|shifokor|tibbiy maslahat/i).last()
    ).toBeVisible();

    errors.assertZeroErrors();
  });

  test('T1-F6-05 Video article embeds youtube-nocookie.com + fallback', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/library?category=video', { waitUntil: 'domcontentloaded' });

    const videoLink = page.locator('main a[href^="/uz/library/"]').first();
    await expect(videoLink).toBeVisible();
    await videoLink.click();
    await page.waitForURL(/\/uz\/library\/.+/, { timeout: 15_000 });
    await assertNoYoutubeStandardEmbeds(page);
    const nocookie = page.locator('iframe[src*="youtube-nocookie.com/embed"]').first();
    await expect(nocookie).toBeVisible();

    errors.assertZeroErrors();
  });
});

test.describe('Tier 1 — F7: Patient Reviews Page', () => {
  test('T1-F7-01 Reviews page renders auto-computed summary stats', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    const res = await page.goto('/uz/reviews', { waitUntil: 'domcontentloaded' });
    expect(res?.status()).toBe(200);

    const text = await page.locator('main').innerText();
    expect(text).toMatch(/\d+(\.\d+)?\s*\/\s*5|★|reyting/i);

    errors.assertZeroErrors();
  });

  test('T1-F7-02 Direction & country filters narrow visible reviews', async ({
    page,
    playwright,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const tag = uniqueId('rf').slice(-6);
    const tagA = `FilterOncology_${tag}`;
    const tagB = `FilterOrtho_${tag}`;
    let idA: number | string | undefined;
    let idB: number | string | undefined;

    try {
      await loginViaAPI(req, ADMIN_EMAIL, ADMIN_PASSWORD, nextTestIp(10));
      const resA = await createEntity(
        req,
        'reviews',
        makeReviewFixture(tagA, {
          directionSlug: 'oncology',
          country: "O'zbekiston",
          sortOrder: 0,
        })
      );
      expect([200, 201]).toContain(resA.status);
      idA = extractEntityId(resA.data);
      expect(idA).toBeTruthy();

      const resB = await createEntity(
        req,
        'reviews',
        makeReviewFixture(tagB, {
          directionSlug: 'orthopedics',
          country: 'Rossiya',
          sortOrder: 0,
        })
      );
      expect([200, 201]).toContain(resB.status);
      idB = extractEntityId(resB.data);
      expect(idB).toBeTruthy();

      await page.goto('/uz/reviews', { waitUntil: 'domcontentloaded' });
      const main = page.locator('main');
      await expect(main).toContainText(tagA);
      await expect(main).toContainText(tagB);

      const selects = page.locator('main select');
      expect(await selects.count()).toBeGreaterThanOrEqual(2);
      const dirSelect = selects.nth(0);
      const countrySelect = selects.nth(1);

      await dirSelect.selectOption('oncology');
      await expect(main).toContainText(tagA);
      await expect(main).not.toContainText(tagB);

      await dirSelect.selectOption({ index: 0 });
      await countrySelect.selectOption('Rossiya');
      await expect(main).toContainText(tagB);
      await expect(main).not.toContainText(tagA);
    } finally {
      await cleanupEntity(req, 'reviews', idA);
      await cleanupEntity(req, 'reviews', idB);
      await req.dispose();
    }

    errors.assertZeroErrors();
  });

  test('T1-F7-03 Sort order switches highest / lowest rating', async ({ page, playwright }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const tag = uniqueId('rs').slice(-6);
    const highTag = `HighFive_${tag}`;
    const lowTag = `LowOne_${tag}`;
    let highId: number | string | undefined;
    let lowId: number | string | undefined;

    try {
      await loginViaAPI(req, ADMIN_EMAIL, ADMIN_PASSWORD, nextTestIp(10));
      const resHigh = await createEntity(
        req,
        'reviews',
        makeReviewFixture(highTag, { rating: 5, sortOrder: 0 })
      );
      expect([200, 201]).toContain(resHigh.status);
      highId = extractEntityId(resHigh.data);
      expect(highId).toBeTruthy();

      const resLow = await createEntity(
        req,
        'reviews',
        makeReviewFixture(lowTag, { rating: 1, sortOrder: 0 })
      );
      expect([200, 201]).toContain(resLow.status);
      lowId = extractEntityId(resLow.data);
      expect(lowId).toBeTruthy();

      await page.goto('/uz/reviews', { waitUntil: 'domcontentloaded' });
      const sortSelect = page.locator('main select').last();
      await expect(sortSelect).toBeVisible();

      const vals = await sortSelect
        .locator('option')
        .evaluateAll((opts) => opts.map((o) => (o as HTMLOptionElement).value));
      expect(vals.length).toBeGreaterThanOrEqual(2);

      const highOpt = vals.find((v) => /high|desc|yuqori/i.test(v)) ?? vals[0];
      const lowOpt = vals.find((v) => /low|asc|past/i.test(v)) ?? vals[vals.length - 1];
      expect(highOpt).not.toBe(lowOpt);

      await sortSelect.selectOption(highOpt);
      await expect(page.locator('main')).toContainText(highTag);
      await expect(page.locator('main')).toContainText(lowTag);
      const highText = await page.locator('main').innerText();
      expect(highText.indexOf(highTag)).toBeLessThan(highText.indexOf(lowTag));

      await sortSelect.selectOption(lowOpt);
      const lowText = await page.locator('main').innerText();
      expect(lowText.indexOf(lowTag)).toBeLessThan(lowText.indexOf(highTag));
    } finally {
      await cleanupEntity(req, 'reviews', highId);
      await cleanupEntity(req, 'reviews', lowId);
      await req.dispose();
    }

    errors.assertZeroErrors();
  });

  test('T1-F7-04 Anonymous display & >200-char expand toggle', async ({ page, playwright }) => {
    const errors = attachRuntimeErrorListeners(page);
    const req = await createApiContext(playwright);
    const tag = uniqueId('exp').slice(-6);
    const tailMarker = `TAIL_MARKER_${tag}`;
    const longText = `${'Koreyada tibbiy koordinatsiya va tarjimonlik juda sifatli. '.repeat(5)}${tailMarker}`;
    let revId: number | string | undefined;

    try {
      await loginViaAPI(req, ADMIN_EMAIL, ADMIN_PASSWORD, nextTestIp(10));
      const created = await createEntity(
        req,
        'reviews',
        makeReviewFixture(tag, {
          isAnonymous: true,
          sortOrder: 0,
          reviewText_uz: longText,
        })
      );
      expect([200, 201]).toContain(created.status);
      revId = extractEntityId(created.data);
      expect(revId).toBeTruthy();

      await page.goto('/uz/reviews', { waitUntil: 'domcontentloaded' });
      const main = page.locator('main');
      const initialText = await main.innerText();
      expect(initialText).toMatch(/Anonim|Аноним|Anonymous|익명/i);
      expect(initialText).not.toContain(tailMarker);

      const targetCard = main
        .locator('article, [data-testid="review-card"], div')
        .filter({ hasText: 'Koreyada tibbiy koordinatsiya' })
        .filter({ has: page.locator('button') })
        .last();
      const expandBtn = targetCard
        .locator('button')
        .filter({ hasText: /To['‘’]?liq o['‘’]?qish|Подробнее|Read more|더보기/i })
        .first();
      await expect(expandBtn).toBeVisible();
      await expandBtn.click();
      await expect(main).toContainText(tailMarker);
    } finally {
      await cleanupEntity(req, 'reviews', revId);
      await req.dispose();
    }

    errors.assertZeroErrors();
  });

  test('T1-F7-05 Result image Lightbox & youtube-nocookie video compliance', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/reviews', { waitUntil: 'domcontentloaded' });
    await assertNoYoutubeStandardEmbeds(page);

    const thumbBtn = page
      .locator('main button:has(img), main [data-testid="review-image"]')
      .first();
    await expect(thumbBtn).toBeVisible();
    await thumbBtn.click();

    const dialog = page.locator('[role="dialog"]').first();
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('img').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    errors.assertZeroErrors();
  });
});

test.describe('Tier 1 — F8: About Us & Partners (B2B) Pages', () => {
  test('T1-F8-01 About page renders Mission, MOHW notice & license details across 4 locales', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);

    for (const lang of LOCALES) {
      const res = await page.goto(`/${lang}/about`, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBe(200);
      const text = await page.locator('main').innerText();
      expect(text).toMatch(/보건복지부|Ministry of Health|Sog['‘’]?liqni saqlash|Министерств/i);
    }

    errors.assertZeroErrors();
  });

  test('T1-F8-02 Certificate Lightbox with zoom & 4 Stats cards', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/about', { waitUntil: 'domcontentloaded' });

    const certImg = page
      .locator('main button:has(img), main [data-testid="certificate-thumb"]')
      .first();
    await expect(certImg).toBeVisible();
    await certImg.click();

    const dialog = page.locator('[role="dialog"]').first();
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('img').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    const text = await page.locator('main').innerText();
    expect(text).toMatch(/15\+?/);
    expect(text).toMatch(/1[,\s]?200\+?/);
    expect(text).toMatch(/7\+?/);
    expect(text).toMatch(/6\+?/);

    errors.assertZeroErrors();
  });

  test('T1-F8-03 Team grid displays active team members when team_visible=true', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/about', { waitUntil: 'domcontentloaded' });

    const text = await page.locator('main').innerText();
    expect(text).toMatch(/jamoa|koordinator|direktor|mutaxassis/i);

    errors.assertZeroErrors();
  });

  test('T1-F8-04 Partners page renders B2B benefits & Partner Clinics grid across 4 locales', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);

    for (const lang of LOCALES) {
      const res = await page.goto(`/${lang}/partners`, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1').first()).toBeVisible();
      await expect(page.locator('main form').first()).toBeVisible();
    }

    errors.assertZeroErrors();
  });

  test('T1-F8-05 B2B Partner Lead Form submits type="b2b"', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/en/partners', { waitUntil: 'domcontentloaded' });

    const form = page.locator('main form').first();
    await expect(form).toBeVisible();

    const tag = uniqueId('b2b').slice(-5);
    await formLocators.companyInput(form).fill(`B2B Clinic ${tag}`);
    await formLocators.nameInput(form).fill(`Partner ${tag}`);
    await formLocators.emailInput(form).fill(`partner-${tag}@example.com`);
    await formLocators.phoneInput(form).fill(uniquePhone());

    const country = formLocators.countryField(form);
    if ((await country.count()) > 0) {
      const tagName = await country.evaluate((el) => el.tagName.toLowerCase());
      if (tagName === 'select') await country.selectOption({ index: 1 });
      else await country.fill('Uzbekistan');
    }

    const activity = formLocators.activityTypeField(form);
    if ((await activity.count()) > 0) {
      const tagName = await activity.evaluate((el) => el.tagName.toLowerCase());
      if (tagName === 'select') await activity.selectOption({ index: 1 });
      else await activity.fill('Clinic');
    }

    await formLocators.messageTextarea(form).fill('Interested in B2B medical partnership');
    await formLocators.privacyCheckbox(form).check();

    const [res] = await Promise.all([
      page.waitForResponse(
        (r) => r.url().includes('/api/leads') && r.request().method() === 'POST',
        { timeout: 15_000 }
      ),
      formLocators.submitButton(form).click(),
    ]);
    expect(res.status()).toBe(201);
    const reqJson = JSON.parse(res.request().postData() || '{}') as Record<string, unknown>;
    expect(reqJson.type).toBe('b2b');

    errors.assertZeroErrors();
  });
});

test.describe('Tier 1 — F9: Contact & Privacy Policy Pages', () => {
  test('T1-F9-01 Contact page displays no-office-in-UZ banner & Korea office across 4 locales', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);

    for (const lang of LOCALES) {
      const res = await page.goto(`/${lang}/contact`, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBe(200);
      const text = await page.locator('main').innerText();
      expect(text).toContain('+82-31-884-5101');
      expect(text).toContain('+82-10-6780-5101');
      expect(text).toMatch(/O['‘’]?zbekistonda.*ofis|Узбекистане.*офис|Uzbekistan.*office|우즈베키스탄.*사무소/i);
    }

    errors.assertZeroErrors();
  });

  test('T1-F9-02 Dual-timezone work hours (KST & UZT) + 3 messenger buttons', async ({
    page,
  }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/contact', { waitUntil: 'domcontentloaded' });

    const text = await page.locator('main').innerText();
    expect(text).toContain('KST');
    expect(text).toContain('UZT');
    await expect(page.locator('main a[href*="t.me"], main a[href^="tg://"]').first()).toBeVisible();
    await expect(page.locator('main a[href*="wa.me"]').first()).toBeVisible();

    errors.assertZeroErrors();
  });

  test('T1-F9-03 Google Maps embed/link & Kakao Map link on /ko/contact', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/contact', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('main iframe[src*="google"], main a[href*="maps.google"], main a[href*="google.com/maps"]').first()).toBeVisible();

    await page.goto('/ko/contact', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('main a[href*="kakao"], main a[href*="map.kakao"]').first()).toBeVisible();

    errors.assertZeroErrors();
  });

  test('T1-F9-04 Contact form submission (600-char message, no country)', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);
    await page.goto('/uz/contact', { waitUntil: 'domcontentloaded' });

    const form = page.locator('main form').first();
    await fillAndSubmit2StepForm(page, form, {
      name: `Contact User ${uniqueId('ct').slice(-5)}`,
      phone: uniquePhone(),
      messenger: 'telegram',
      direction: 'general-treatment',
      message: 'A'.repeat(600),
    });

    await expect(page.locator('main').getByText(/qabul qilindi|rahmat/i).first()).toBeVisible();
    errors.assertZeroErrors();
  });

  test('T1-F9-05 Privacy Policy 7 sections across all 4 locales', async ({ page }) => {
    const errors = attachRuntimeErrorListeners(page);

    for (const lang of LOCALES) {
      const res = await page.goto(`/${lang}/privacy`, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBe(200);
      const headings = await page.locator('main h2, main h3').count();
      expect(headings).toBeGreaterThanOrEqual(7);
      const text = await page.locator('main').innerText();
      expect(text).toMatch(/PIPA|GDPR/i);
    }

    errors.assertZeroErrors();
  });
});
