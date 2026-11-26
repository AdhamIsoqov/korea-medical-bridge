import { APIRequestContext, Browser, BrowserContext, expect, Page } from '@playwright/test';
import { adminLogin } from './api';
import { ADMIN_EMAIL, ADMIN_PASSWORD, BASE_URL, nextTestIp } from './env';
import { adminLocators } from './locators';

export async function loginViaAPI(
  request: APIRequestContext,
  email = ADMIN_EMAIL,
  password = ADMIN_PASSWORD,
  ip?: string
): Promise<void> {
  const res = await adminLogin(request, email, password, ip || nextTestIp(10));
  expect(res.status, `Expected admin login to succeed for ${email}, got ${res.status}: ${JSON.stringify(res.data)}`).toBe(200);
}

export async function loginViaUI(
  page: Page,
  email = ADMIN_EMAIL,
  password = ADMIN_PASSWORD
): Promise<void> {
  await page.goto('/admin/login', { waitUntil: 'domcontentloaded' });
  const emailInput = adminLocators.loginEmail(page);
  const passwordInput = adminLocators.loginPassword(page);
  const submitBtn = adminLocators.loginSubmit(page);

  await expect(emailInput).toBeVisible();
  await emailInput.fill(email);
  await passwordInput.fill(password);

  await Promise.all([
    page.waitForURL((url) => url.pathname === '/admin' || (url.pathname.startsWith('/admin') && !url.pathname.includes('/login')), {
      timeout: 15_000,
    }),
    submitBtn.click(),
  ]);
}

export async function createAuthenticatedAdminContext(
  browser: Browser,
  ip?: string
): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({
    baseURL: BASE_URL,
    viewport: { width: 1440, height: 900 },
    extraHTTPHeaders: {
      Origin: BASE_URL,
      Referer: `${BASE_URL}/admin`,
      'X-Forwarded-For': ip || nextTestIp(10),
    },
  });
  const page = await context.newPage();
  await loginViaUI(page);
  return { context, page };
}
