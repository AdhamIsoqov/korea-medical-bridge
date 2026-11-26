import { test as base, expect, BrowserContext, Page } from '@playwright/test';
import { nextTestIp } from './env';

export interface IsolatedTestFixtures {
  testIp: string;
}

export const test = base.extend<IsolatedTestFixtures>({
  testIp: async ({}, use) => {
    await use(nextTestIp(10));
  },
  context: async ({ context, testIp }, use) => {
    await context.setExtraHTTPHeaders({
      'X-Forwarded-For': testIp,
    });
    await use(context);
  },
});

export { expect };
export type { BrowserContext, Page };
