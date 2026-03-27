import { test, expect } from '@playwright/test';
import path from 'path';

/**
 * Face Recognition Business E2E Test
 * Tests the Face Comparison flow in Playground.
 */
test.describe('Face Recognition Flow @face', () => {
  const FIXTURE_1 = path.resolve(process.cwd(), 'tests/e2e/fixtures/face_1.jpg');
  const FIXTURE_2 = path.resolve(process.cwd(), 'tests/e2e/fixtures/face_2.jpg');

  test.beforeEach(async ({ page }) => {
    // No need for registration/login anymore
    await page.goto('/#/playground');
    await page.waitForLoadState('networkidle');
  });

  test('should complete Face Comparison successfully @p0', async ({ page }) => {
    console.log('[E2E Face] Starting Face Comparison test...');
    // Note: We removed page.route() to let requests hit the real backend.
    // 1. Go to Playground
    await page.goto('/#/playground');
    await page.waitForLoadState('networkidle');

    // 2. Select Global Region
    console.log('[E2E Face] Selecting Global region...');
    await page.getByRole('button', { name: /Select Region|选择区域/i }).first().click();
    await page.getByRole('button').filter({ hasText: 'Global' }).click();
    await page.waitForTimeout(1000);

    // 3. Select Face Comparison (1:1)
    console.log('[E2E Face] Selecting Face feature...');
    await page.getByTestId('feature-item-face_compare').click();
    await page.waitForTimeout(1000);

    // 4. Upload two images
    console.log('[E2E Face] Uploading fixture images...');
    const fileInputs = page.locator('input[type="file"]');
    await fileInputs.nth(0).setInputFiles(FIXTURE_1);
    await fileInputs.nth(1).setInputFiles(FIXTURE_2);
    await page.waitForTimeout(1000);

    // 5. Run Analysis
    console.log('[E2E Face] Clicking Run Analysis...');
    const analyzeBtn = page.getByRole('button', { name: /Run Analysis|运行分析/i });
    await expect(analyzeBtn).toBeEnabled();
    await analyzeBtn.click();

    // 6. Verify Result (PASS Criteria)
    console.log('[E2E Face] Waiting for comparison result...');
    await expect(page.locator('div, section').filter({ hasText: /Result|结果/i }).first()).toBeVisible({ timeout: 30000 });
    console.log('[E2E Face] Test Passed!');
  });
});
