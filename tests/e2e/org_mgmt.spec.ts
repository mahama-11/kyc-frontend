import { test, expect } from '@playwright/test';

test.describe('Organization Management - Real Flow @org', () => {
  // Reset storage state for org tests to ensure we are testing from scratch
  test.use({ storageState: { cookies: [], origins: [] } });

  const TEST_EMAIL = `org-e2e-${Date.now()}@example.com`;
  const TEST_PASSWORD = 'Password123!';
  const ORG_NAME_1 = 'Initial Org';
  const ORG_NAME_2 = 'Secondary Org';

  test.beforeEach(async ({ page }) => {
    // 1. Register (Auto-login is now enabled)
    await page.goto('/#/register');
    await page.locator('#name').fill('Org Manager');
    await page.locator('#company').fill(ORG_NAME_1);
    await page.locator('#email-address').fill(TEST_EMAIL);
    await page.locator('#password').fill(TEST_PASSWORD);
    await page.getByRole('button', { name: /Create Account|注册/i }).click();
    
    // 1.1 Successful registration should now AUTO-LOGIN and lead to console
    await expect(page).toHaveURL(/.*#\/console|.*#\/onboarding/, { timeout: 15000 });
  });

  test('should create a new organization and switch between them @p0', async ({ page }) => {
    // 2. Open Org Menu in Sidebar
    const orgMenuBtn = page.locator('aside').getByRole('button').filter({ hasText: ORG_NAME_1 });
    await orgMenuBtn.click();

    // 3. Click "New Organization"
    await page.getByRole('link', { name: /New Organization|新建组织/i }).click();
    await expect(page).toHaveURL(/.*#\/onboarding/);

    // 4. Create second org
    await page.getByPlaceholder(/Acme Corp/i).fill(ORG_NAME_2);
    await page.getByRole('button', { name: /Create & Enter|创建/i }).click();
    
    // Should return to console
    await expect(page).toHaveURL(/.*#\/console/, { timeout: 20000 });
    
    // 5. Verify current org is ORG_NAME_2
    await expect(page.locator('aside').getByText(ORG_NAME_2)).toBeVisible({ timeout: 10000 });

    // 6. Switch back to ORG_NAME_1
    await page.locator('aside').getByRole('button').filter({ hasText: ORG_NAME_2 }).click();
    await page.getByRole('button', { name: ORG_NAME_1 }).click();

    // 7. Verify switch success (wait for loading overlay to disappear)
    await expect(page.getByText(/Switching Workspace/i)).not.toBeVisible();
    await expect(page.locator('aside').getByText(ORG_NAME_1)).toBeVisible();
    
    // Check if the dashboard header reflects the org name
    await expect(page.getByRole('heading', { name: /Overview|概览/i })).toBeVisible();
  });
});
