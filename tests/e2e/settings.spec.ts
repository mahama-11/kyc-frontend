import { test, expect } from '@playwright/test';

/**
 * Settings and Profile Management E2E Test
 * Tests updating user profile and organization information.
 */
test.describe('Settings and Profile Flow @settings', () => {
  const TEST_EMAIL = `settings-e2e-${Date.now()}@example.com`;
  const TEST_PASSWORD = 'Password123!';
  const INITIAL_ORG = 'Settings Org';
  const NEW_USER_NAME = 'John Doe Updated';
  const NEW_ORG_NAME = 'Updated Org Corp';

  test.beforeEach(async ({ page }) => {
    // 1. Register and Login (Auto-login)
    await page.goto('/#/register');
    await page.locator('#name').fill('John Doe');
    await page.locator('#company').fill(INITIAL_ORG);
    await page.locator('#email-address').fill(TEST_EMAIL);
    await page.locator('#password').fill(TEST_PASSWORD);
    await page.getByRole('button', { name: /Create Account|注册/i }).click();
    await expect(page).toHaveURL(/.*#\/console/, { timeout: 15000 });
  });

  test('should update user profile information successfully @p0', async ({ page }) => {
    // 2. Go to User Settings
    await page.getByTestId('user-menu-button').click();
    await page.getByRole('link', { name: /User Settings|个人设置/i }).click();
    await expect(page).toHaveURL(/.*#\/account\/profile/);

    // 3. Click Edit
    await page.getByTestId('edit-profile-button').click();

    // 4. Update Name
    const nameInput = page.locator('#fullName');
    await nameInput.clear();
    await nameInput.fill(NEW_USER_NAME);

    // 5. Save
    await page.getByRole('button', { name: /Save|保存/i }).first().click();

    // 6. Verify Success
    await expect(page.getByText(/Profile updated successfully|个人资料更新成功/i)).toBeVisible({ timeout: 10000 });
    
    // Verify name in Header/Profile
    await expect(page.getByText(NEW_USER_NAME).first()).toBeVisible();
    
    // Refresh and check persistence
    await page.reload();
    await expect(page.locator('#fullName')).toHaveValue(NEW_USER_NAME);
  });

  test('should update organization name successfully @p0', async ({ page }) => {
    // 2. Go to Organization Settings
    await page.locator('aside').getByRole('link', { name: /Org Settings|组织设置/i }).click();
    await expect(page).toHaveURL(/.*#\/console\/settings/);

    // 3. Update Org Name
    const orgNameInput = page.getByPlaceholder(/Enter organization name|输入组织名称/i);
    await orgNameInput.clear();
    await orgNameInput.fill(NEW_ORG_NAME);

    // 4. Save
    const saveBtn = page.getByRole('button', { name: /Save Changes|保存/i }).first();
    await saveBtn.click();

    // 5. Verify Success (PASS Criteria: Success toast and UI update)
    // The actual text is "Organization updated" in Settings.tsx
    await expect(page.getByText(/Organization updated|组织信息更新成功/i)).toBeVisible({ timeout: 10000 });
    
    // Sidebar should reflect the new name
    await expect(page.locator('aside').getByText(NEW_ORG_NAME)).toBeVisible();
    
    // Refresh and check
    await page.reload();
    await expect(page.locator('#orgName')).toHaveValue(NEW_ORG_NAME);
  });
});
