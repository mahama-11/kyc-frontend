import { test, expect } from '@playwright/test';

test.describe('Authentication Flow @auth', () => {
  // Reset storage state for auth tests to ensure we are testing the actual login/register flow
  test.use({ storageState: { cookies: [], origins: [] } });

  const TEST_EMAIL = `auth-e2e-${Date.now()}@example.com`;
  const TEST_PASSWORD = 'Password123!';
  const TEST_NAME = 'E2E Test User';
  const TEST_ORG = 'E2E Test Corp';

  test('should register a new user successfully @smoke @p0', async ({ page }) => {
    await page.goto('/#/register');
    await page.waitForLoadState('networkidle');
    
    await page.locator('#name').fill(TEST_NAME);
    await page.locator('#company').fill(TEST_ORG);
    await page.locator('#email-address').fill(TEST_EMAIL);
    await page.locator('#password').fill(TEST_PASSWORD);
    
    await page.getByRole('button', { name: /Create Account|注册/i }).click();
    
    // Redirection check: Successful registration should now AUTO-LOGIN and lead to console
    await expect(page).toHaveURL(/.*#\/console|.*#\/onboarding/, { timeout: 15000 });
  });

  test('should login successfully and redirect to console dashboard @p0', async ({ page }) => {
    await page.goto('/#/login');
    await page.waitForLoadState('networkidle');
    
    await page.locator('#email-address').fill(TEST_EMAIL);
    await page.locator('#password').fill(TEST_PASSWORD);
    
    // Capture and log the login response
    const [response] = await Promise.all([
      page.waitForResponse(res => res.url().includes('/api/v1/auth/login') && res.request().method() === 'POST'),
      page.getByRole('button', { name: /Submit|登录|Sign in/i }).click()
    ]);

    const status = response.status();
    const body = await response.json();
    console.log(`\nDEBUG: Login Status: ${status}`);
    console.log(`DEBUG: Login Response Body: ${JSON.stringify(body, null, 2)}\n`);

    expect(status).toBe(200);
    expect([0, 200]).toContain(body.code);
    
    // Redirect to console or onboarding if no org
    await expect(page).toHaveURL(/.*#\/console|.*#\/onboarding/, { timeout: 15000 });
  });

  test('should show error on invalid login @p1', async ({ page }) => {
    await page.goto('/#/login');
    await page.waitForLoadState('networkidle');
    
    await page.locator('#email-address').fill('nonexistent@example.com');
    await page.locator('#password').fill('wrongpassword');
    
    // Wait for the response after clicking submit
    const responsePromise = page.waitForResponse('**/api/v1/auth/login');
    await page.getByRole('button', { name: /Submit|登录|Sign in/i }).click();
    await responsePromise;
    
    // Error message check - more broad regex and longer timeout
    await expect(page.locator('div, span, p').filter({ hasText: /Invalid|wrong|error|失败|错误/i }).first()).toBeVisible({ timeout: 15000 });
  });
});
