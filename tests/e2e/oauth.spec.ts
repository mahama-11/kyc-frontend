import { test, expect } from '@playwright/test';

/**
 * OAuth Client Management E2E Test
 * Tests creating, listing, and viewing OAuth clients in the Developer console.
 */
test.describe('OAuth Client Management Flow @oauth', () => {
  const TEST_EMAIL = `oauth-e2e-${Date.now()}@example.com`;
  const TEST_PASSWORD = 'Password123!';
  const CLIENT_NAME = 'E2E Test Client';

  test.beforeEach(async ({ page }) => {
    // 1. Register and Login (Auto-login)
    await page.goto('/#/register');
    await page.locator('#name').fill('OAuth Admin');
    await page.locator('#company').fill('OAuth Org');
    await page.locator('#email-address').fill(TEST_EMAIL);
    await page.locator('#password').fill(TEST_PASSWORD);
    await page.getByRole('button', { name: /Create Account|注册/i }).click();
    await expect(page).toHaveURL(/.*#\/console/, { timeout: 15000 });
  });

  test('should create an OAuth client and see it in the list @p0', async ({ page }) => {
    // 2. Go to OAuth Apps
    await page.locator('aside').getByRole('link', { name: /OAuth Apps/i }).click();
    await expect(page).toHaveURL(/.*#\/console\/oauth/);

    // 3. Click Create Client
    // Use the primary register button
    await page.getByRole('button', { name: /Register Client|注册客户端/i }).first().click();
    await page.waitForTimeout(1000);

    // 4. Fill Client Details
    await page.getByPlaceholder(/My Mobile App|应用名称/i).fill(CLIENT_NAME);
    await page.getByPlaceholder(/description|描述/i).fill('Test application for E2E verification');
    
    // 5. Submit
    // Inside the modal
    await page.locator('div[role="dialog"], .modal, .card').getByRole('button', { name: /Register Client|创建客户端/i }).last().click();

    // 6. Verify Secret Modal
    await expect(page.getByText(/Client Secret|密钥/i)).toBeVisible({ timeout: 15000 });
    const secret = await page.locator('div.font-mono').first().textContent();
    expect(secret?.length).toBeGreaterThan(10);

    // 7. Close Modal and verify List
    await page.getByRole('button', { name: /I have saved it|我已保存/i }).click();
    
    // Verify client appears in the table
    await expect(page.getByText(CLIENT_NAME)).toBeVisible();
    await expect(page.getByText(/Active|激活/i).first()).toBeVisible();
  });
});
