import { test as base, expect, BrowserContext, Page } from '@playwright/test';
import { BASE_URL, nextTestIp } from './env';

export interface IsolatedTestFixtures {
  testIp: string;
}

export const test = base.extend<IsolatedTestFixtures>({
  testIp: async ({}, use) => {
    await use(nextTestIp(10));
  },
  context: async ({ context, testIp }, use) => {
    const appOrigin = new URL(BASE_URL).origin;
    await context.route(
      (url) => url.origin === appOrigin && url.pathname.startsWith('/api/'),
      async (route) => {
        const headers = {
          ...route.request().headers(),
          'x-forwarded-for': testIp,
        };
        await route.continue({ headers });
      }
    );
    await use(context);
  },
});

export { expect };
export type { BrowserContext, Page };
