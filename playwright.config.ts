import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on local for better observability. */
  workers: 1,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [['list'], ['html', { outputFolder: 'tests/reports', open: 'never' }]],
  /* Directory for test artifacts such as screenshots, videos, traces, etc. */
  outputDir: 'tests/test-results',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    baseURL: 'http://127.0.0.1:3000',
    headless: false,
    viewport: { width: 1280, height: 720 },
    permissions: ['camera', 'microphone'],
    screenshot: 'on',
    video: 'on',
    trace: 'on-first-retry',

    launchOptions: {
      args: [
        '--use-fake-ui-for-media-stream',
        '--use-fake-device-for-media-stream',
      ],
      slowMo: 100
    },
    actionTimeout: 10000,
    navigationTimeout: 15000,
  },
  projects: [
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        // Use the saved state for all tests except the setup
        storageState: 'tests/.auth/user.json',
      },
      dependencies: ['setup'],
    },
  ],
  webServer: [
    {
      command: 'cd ../v-backend && go run cmd/server/main.go --config config.test.yaml',
      port: 8082,
      reuseExistingServer: true,
      timeout: 120_000,
    },
    {
      command: 'VITE_EMBED_ALLOW_PUBLIC=true npm run dev',
      port: 3000,
      reuseExistingServer: true,
      timeout: 120_000,
      env: {
        VITE_USE_MOCK: 'false',
      },
    }
  ],
});
