import fs from 'fs';
import path from 'path';
import { defineConfig } from '@playwright/test';

const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
const SKIP_WEBSERVER = process.env.PLAYWRIGHT_SKIP_WEBSERVER === '1';
const USE_BUNDLED_CHROMIUM = process.env.PLAYWRIGHT_USE_BUNDLED_CHROMIUM === '1';
const DEFAULT_CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function resolveExecutablePath(): string | undefined {
  if (process.env.PLAYWRIGHT_CHROME_PATH && fs.existsSync(process.env.PLAYWRIGHT_CHROME_PATH)) {
    return process.env.PLAYWRIGHT_CHROME_PATH;
  }
  if (!USE_BUNDLED_CHROMIUM && fs.existsSync(DEFAULT_CHROME_PATH)) {
    return DEFAULT_CHROME_PATH;
  }
  return undefined;
}

function resolveVideoMode(): 'off' | 'retain-on-failure' {
  if (process.env.PLAYWRIGHT_VIDEO === 'off') return 'off';
  if (process.env.PLAYWRIGHT_VIDEO === 'retain-on-failure') return 'retain-on-failure';
  const localAppData = process.env.LOCALAPPDATA;
  if (localAppData) {
    const msPwDir = path.join(localAppData, 'ms-playwright');
    if (fs.existsSync(msPwDir)) {
      const hasFfmpeg = fs
        .readdirSync(msPwDir)
        .some(
          (entry) =>
            entry.startsWith('ffmpeg-') &&
            fs.existsSync(path.join(msPwDir, entry, 'ffmpeg-win64.exe'))
        );
      if (hasFfmpeg) return 'retain-on-failure';
    }
  }
  return 'off';
}

const executablePath = resolveExecutablePath();
const videoMode = resolveVideoMode();

export default defineConfig({
  testDir: __dirname,
  outputDir: path.join(__dirname, 'test-results'),
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [
    ['list'],
    ['html', { outputFolder: path.join(__dirname, 'playwright-report'), open: 'never' }],
  ],
  use: {
    baseURL: BASE_URL,
    viewport: { width: 1440, height: 900 },
    trace: process.env.PLAYWRIGHT_TRACE === 'retain-on-failure' ? 'retain-on-failure' : 'off',
    screenshot: 'only-on-failure',
    video: videoMode,
    launchOptions: executablePath ? { executablePath } : undefined,
  },
  projects: [
    {
      name: 'core-e2e',
      testMatch: /tier(1|2|3|4)-(?!security-lockouts).*\.spec\.ts$/,
    },
    {
      name: 'security-exhaustion',
      testMatch: /tier2-security-lockouts\.spec\.ts$/,
      dependencies: ['core-e2e'],
    },
  ],
  webServer: SKIP_WEBSERVER
    ? undefined
    : {
        command: process.env.PLAYWRIGHT_SERVER_CMD || 'npm run dev -- --port 3000',
        cwd: path.resolve(__dirname, '..', '..'),
        url: BASE_URL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        env: {
          ...process.env,
          TELEGRAM_MODE: process.env.TELEGRAM_MODE || 'mock',
          TURNSTILE_MODE: process.env.TURNSTILE_MODE || 'mock',
        },
      },
});
