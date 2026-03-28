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

  test.use({ storageState: 'tests/.auth/user.json' });

  test.beforeEach(async ({ page }) => {
    // 1. We will rely on global auth instead of registering a new user per test to avoid conflicts
    await page.goto('/#/console');
    await page.waitForLoadState('networkidle');
    // Ensure we are fully loaded in console
    await expect(page.locator('aside')).toBeVisible({ timeout: 15000 });
  });

  test('should update user profile information successfully @p0', async ({ page }) => {
    // Navigate directly to console first to ensure auth context is loaded properly
    
    // Use the top right menu to navigate to profile to ensure states are loaded
    await page.getByTestId('user-menu-button').click();
    await page.getByRole('link', { name: /User Settings|个人设置/i }).click();
    
    // Explicitly wait for the Edit Profile button to be visible
    const editBtn = page.locator('[data-testid="edit-profile-button"]');
    await expect(editBtn).toBeVisible({ timeout: 15000 });

    // 3. Click Edit
    await editBtn.click();

    // 4. Update Name
    const nameInput = page.locator('input[placeholder="Full Name"]');
    await expect(nameInput).toBeVisible();
    await nameInput.clear();
    await nameInput.fill(NEW_USER_NAME);

    // 5. Save
    await page.getByRole('button', { name: /Save|保存/i, exact: true }).first().click();

    // 6. Verify Success
    await expect(page.getByText(/Profile updated successfully|个人资料更新成功/i)).toBeVisible({ timeout: 10000 });
    
    // Verify name in Header/Profile
    await expect(page.getByText(NEW_USER_NAME).first()).toBeVisible();
    
    // Refresh and check persistence
    await page.reload();
    await page.waitForLoadState('networkidle');
    // Ensure fully loaded
    await expect(page.locator('aside')).toBeVisible({ timeout: 15000 });
    
    // Navigate back to profile
    await page.getByTestId('user-menu-button').click();
    await page.getByRole('link', { name: /User Settings|个人设置/i }).click();

    const editBtnAfter = page.locator('[data-testid="edit-profile-button"]');
    await expect(editBtnAfter).toBeVisible({ timeout: 15000 });
    await editBtnAfter.click();
    await expect(page.locator('input[placeholder="Full Name"]')).toHaveValue(NEW_USER_NAME);
  });

  test('should update organization name successfully @p0', async ({ page }) => {
    // 1. We will rely on global auth instead of registering a new user per test to avoid conflicts
    await page.goto('/#/console');
    await page.waitForLoadState('networkidle');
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
    
    // Sidebar should reflect the new name (need to ensure it waits for state sync)
    await page.waitForLoadState('networkidle');
    
    // Refresh and check
    await page.reload();
    await page.waitForLoadState('networkidle');
    await expect(page.locator('aside')).toBeVisible({ timeout: 15000 });
    
    // Navigate back to org settings
    await page.locator('aside').getByRole('link', { name: /Org Settings|组织设置/i }).click();
    
    await expect(page.getByPlaceholder(/Enter organization name|输入组织名称/i)).toHaveValue(NEW_ORG_NAME, { timeout: 10000 });
  });
});
