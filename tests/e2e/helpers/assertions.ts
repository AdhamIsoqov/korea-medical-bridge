import { expect, Page } from '@playwright/test';
import { Locale, LOCALES } from './env';
import { FORBIDDEN_MEDICAL_CLAIMS } from '../fixtures/test-data';

export interface RuntimeErrorTracker {
  pageErrors: string[];
  serverErrors: { url: string; status: number }[];
  assertZeroErrors: () => void;
}

export function attachRuntimeErrorListeners(page: Page): RuntimeErrorTracker {
  const pageErrors: string[] = [];
  const serverErrors: { url: string; status: number }[] = [];

  page.on('pageerror', (err) => {
    pageErrors.push(err.message || String(err));
  });

  page.on('response', (res) => {
    if (res.status() >= 500) {
      serverErrors.push({ url: res.url(), status: res.status() });
    }
  });

  return {
    pageErrors,
    serverErrors,
    assertZeroErrors: () => {
      expect(pageErrors, `Uncaught page errors detected: ${pageErrors.join('; ')}`).toEqual([]);
      expect(serverErrors, `HTTP 5xx responses detected: ${JSON.stringify(serverErrors)}`).toEqual([]);
    },
  };
}

export async function assertNoHorizontalOverflow(page: Page, contextLabel = ''): Promise<void> {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    metrics.scrollWidth,
    `Horizontal overflow detected ${contextLabel ? `(${contextLabel}) ` : ''}: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`
  ).toBeLessThanOrEqual(metrics.innerWidth);
}

export async function assertNoDollarPrices(page: Page, scopeSelector = 'body'): Promise<void> {
  const text = await page.locator(scopeSelector).innerText();
  const dollarMatches = text.match(/\$\s*\d[\d,.]*/g);
  expect(
    dollarMatches,
    `Explicit dollar prices are strictly prohibited by TZ: found ${JSON.stringify(dollarMatches)}`
  ).toBeNull();
}

export async function assertNoForbiddenMedicalClaims(page: Page): Promise<void> {
  const text = (await page.locator('body').innerText()).toLowerCase();
  for (const phrase of FORBIDDEN_MEDICAL_CLAIMS) {
    expect(
      text.includes(phrase.toLowerCase()),
      `Forbidden medical guarantee claim found in page text: "${phrase}"`
    ).toBe(false);
  }
}

export async function assertSeoHead(
  page: Page,
  opts: {
    lang: Locale;
    expectedOgType?: 'website' | 'article';
    maxTitleLen?: number;
    maxDescLen?: number;
  }
): Promise<void> {
  const maxTitle = opts.maxTitleLen ?? 65;
  const maxDesc = opts.maxDescLen ?? 170;

  const headData = await page.evaluate(() => {
    const htmlLang = document.documentElement.getAttribute('lang') || '';
    const title = (document.title || '').trim();
    const desc =
      document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '';
    const canonical =
      document.querySelector('link[rel="canonical"]')?.getAttribute('href')?.trim() || '';
    const alternates = Array.from(document.querySelectorAll('link[rel="alternate"][hreflang]')).map(
      (el) => ({
        hreflang: el.getAttribute('hreflang') || '',
        href: el.getAttribute('href') || '',
      })
    );
    const ogTitle =
      document.querySelector('meta[property="og:title"]')?.getAttribute('content')?.trim() || '';
    const ogDesc =
      document.querySelector('meta[property="og:description"]')?.getAttribute('content')?.trim() ||
      '';
    const ogUrl =
      document.querySelector('meta[property="og:url"]')?.getAttribute('content')?.trim() || '';
    const ogType =
      document.querySelector('meta[property="og:type"]')?.getAttribute('content')?.trim() || '';
    const ogImage =
      document.querySelector('meta[property="og:image"]')?.getAttribute('content')?.trim() || '';
    const ogLocale =
      document.querySelector('meta[property="og:locale"]')?.getAttribute('content')?.trim() || '';
    return {
      htmlLang,
      title,
      desc,
      canonical,
      alternates,
      ogTitle,
      ogDesc,
      ogUrl,
      ogType,
      ogImage,
      ogLocale,
    };
  });

  expect(headData.htmlLang).toBe(opts.lang);
  expect(headData.title.length, `Empty <title>`).toBeGreaterThan(0);
  expect(headData.title.length, `<title> too long: "${headData.title}"`).toBeLessThanOrEqual(maxTitle);
  expect(headData.title).not.toMatch(/undefined|null/i);

  expect(headData.desc.length, `Empty <meta name="description">`).toBeGreaterThan(0);
  expect(headData.desc.length, `<meta description> too long`).toBeLessThanOrEqual(maxDesc);
  expect(headData.desc).not.toMatch(/undefined|null/i);

  expect(headData.canonical, 'Missing <link rel="canonical">').toMatch(/^https?:\/\/|^\//);
  expect(headData.canonical).toContain(`/${opts.lang}`);

  const hreflangSet = new Set(headData.alternates.map((a) => a.hreflang));
  for (const loc of [...LOCALES, 'x-default']) {
    expect(hreflangSet.has(loc), `Missing hreflang="${loc}"`).toBe(true);
  }

  expect(headData.ogTitle.length, 'Missing og:title').toBeGreaterThan(0);
  expect(headData.ogDesc.length, 'Missing og:description').toBeGreaterThan(0);
  expect(headData.ogUrl.length, 'Missing og:url').toBeGreaterThan(0);
  expect(headData.ogImage.length, 'Missing og:image').toBeGreaterThan(0);
  expect(headData.ogLocale.length, 'Missing og:locale').toBeGreaterThan(0);
  if (opts.expectedOgType) {
    expect(headData.ogType).toBe(opts.expectedOgType);
  }
}

export async function assertNoYoutubeStandardEmbeds(page: Page): Promise<void> {
  const badIframes = await page.locator('iframe[src*="youtube.com/embed"]').count();
  expect(badIframes, 'Standard youtube.com/embed iframe is forbidden; must use youtube-nocookie.com').toBe(0);
}
