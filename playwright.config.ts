import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:3000',
    headless: false,
    viewport: { width: 390, height: 844 },
    permissions: ['camera'],
    screenshot: 'on',
    video: 'on',
    trace: 'on-first-retry',
    launchOptions: {
      slowMo: 600
    },
    actionTimeout: 10000,
    navigationTimeout: 15000,
  },
  webServer: {
    command: 'VITE_EMBED_ALLOW_PUBLIC=true npm run dev',
    url: 'http://localhost:3000/',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
