import { test as setup, expect } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const authFile = path.join(__dirname, '../.auth/user.json');

setup('authenticate', async ({ page }) => {
  console.log('[E2E Setup] Starting global authentication setup...');
  const TEST_EMAIL = 'e2e-persistent-user@example.com';
  const TEST_PASSWORD = 'Password123!';
  const TEST_NAME = 'E2E Persistent User';
  const TEST_ORG = 'E2E Persistent Org';

  // 1. Try to login first (most efficient)
  console.log(`[E2E Setup] Attempting login with ${TEST_EMAIL}...`);
  await page.goto('/#/login');
  await page.locator('#email-address').fill(TEST_EMAIL);
  await page.locator('#password').fill(TEST_PASSWORD);
  await page.getByRole('button', { name: /Submit|登录|Sign in/i }).click();

  // If login fails (user doesn't exist), try to register
  const loginSuccess = await page.waitForURL(/.*#\/console/, { timeout: 5000 }).then(() => true).catch(() => false);

  if (!loginSuccess) {
    console.log('[E2E Setup] Login failed or timed out, attempting registration...');
    await page.goto('/#/register');
    await page.locator('#name').fill(TEST_NAME);
    await page.locator('#company').fill(TEST_ORG);
    await page.locator('#email-address').fill(TEST_EMAIL);
    await page.locator('#password').fill(TEST_PASSWORD);
    await page.getByRole('button', { name: /Create Account|注册/i }).click();
    
    // Registration should lead to console (auto-login)
    await expect(page).toHaveURL(/.*#\/console/, { timeout: 15000 });
  }

  console.log('[E2E Setup] Authentication successful, saving state to:', authFile);
  await page.context().storageState({ path: authFile });
});
