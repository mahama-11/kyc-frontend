import { test, expect } from '@playwright/test';

test.describe('Playground Configuration Flow', () => {
  const TEST_EMAIL = 'e2e-user@example.com';
  const TEST_PASSWORD = 'password123';
  const TEST_NAME = 'E2E User';
  const TEST_ORG = 'E2E Corp';

  test.beforeEach(async ({ page }) => {
    // Mock login and session
    await page.route('**/api/v1/auth/login', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          code: 0,
          data: {
            id: 'user_123',
            name: TEST_NAME,
            email: TEST_EMAIL,
            role: 'user',
            org_id: 'org_123',
            access_token: 'mock_token_abc123',
            orgs: [{ id: 'org_123', name: TEST_ORG, role: 'owner' }]
          }
        })
      });
    });

    await page.route('**/api/v1/console/users/me', async route => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
                code: 0,
                data: {
                    id: 'user_123',
                    name: TEST_NAME,
                    email: TEST_EMAIL,
                    orgs: [{ id: 'org_123', name: TEST_ORG, role: 'owner' }],
                    current_org_id: 'org_123'
                }
            })
        });
    });

    // Mock STS token generation
    await page.route('**/api/v1/console/sandbox/token', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          code: 0,
          data: { token: 'sts_token_123' }
        })
      });
    });

    // Perform login to reach Playground
    await page.goto('/login');
    await page.locator('id=email-address').fill(TEST_EMAIL);
    await page.locator('id=password').fill(TEST_PASSWORD);
    await page.getByRole('button', { name: /Sign in|登录/i }).click();
    await expect(page).toHaveURL(/.*\/console/);
  });

  test('should allow user to navigate to Playground and modify settings', async ({ page }) => {
    await page.getByRole('link', { name: /Playground|演示中心/i }).click();
    await expect(page).toHaveURL(/.*\/playground/);
    
    // Check if the sidebar with settings is visible
    await expect(page.getByText(/Configurations|配置选项/i)).toBeVisible();
    
    // Switch between Silent and Video Liveness
    const videoOption = page.getByText(/Video Liveness|视频活体/i);
    await videoOption.click();
    
    // Verify the UI feedback (active state or URL update)
    // Here we can check if the preview URL reflects the changes
    const previewUrlInput = page.getByRole('textbox', { name: /Integration URL|预览链接/i });
    await expect(previewUrlInput).toHaveValue(/.*liveness_type=video/);
    
    // Switch back to Silent
    const silentOption = page.getByText(/Silent Liveness|静默活体/i);
    await silentOption.click();
    await expect(previewUrlInput).toHaveValue(/.*liveness_type=silent/);
    
    // Check Language switching in Playground
    const langSelect = page.getByRole('combobox', { name: /Language|语言/i });
    if (await langSelect.isVisible()) {
        await langSelect.selectOption('zh');
        await expect(previewUrlInput).toHaveValue(/.*lang=zh/);
    }
  });

  test('should generate and display STS token for Playground', async ({ page }) => {
    await page.goto('/playground');
    
    // Ensure the Generate/Refresh button works
    const refreshBtn = page.getByRole('button', { name: /Refresh Token|刷新/i });
    if (await refreshBtn.isVisible()) {
        await refreshBtn.click();
        // Check for toast or success message
        await expect(page.getByText(/Token refreshed|刷新成功/i)).toBeVisible();
    }
  });
});
