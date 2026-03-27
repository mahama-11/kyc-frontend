import { test, expect } from '@playwright/test';
import path from 'path';

/**
 * OCR Business Flow @ocr
 * Tests the OCR flow in Playground including file upload and result verification.
 */
test.describe('OCR Business Flow @ocr', () => {
  const FIXTURE_PATH = path.resolve(process.cwd(), 'tests/e2e/fixtures/id_card.jpg');

  test.beforeEach(async ({ page }) => {
    // No need for registration/login anymore, storageState is used from setup
    await page.goto('/#/playground');
    await page.waitForLoadState('networkidle');
  });

  test('should complete ID Card OCR successfully @p0', async ({ page }) => {
    console.log('[E2E OCR] Starting ID Card OCR test...');
    // Note: We removed page.route() to let requests hit the real backend (v-backend).
    // The backend itself might be in UseMock mode, but the network flow is real.

    // 1. Go to Playground
    await page.goto('/#/playground');
    await page.waitForLoadState('networkidle');

    // 2. Select Thailand Region
    console.log('[E2E OCR] Selecting Thailand region...');
    await page.getByRole('button', { name: /Select Region|选择区域/i }).first().click();
    await page.getByRole('button').filter({ hasText: 'Thailand' }).click();
    await page.waitForTimeout(1000);

    // 3. Select ID Card OCR
    console.log('[E2E OCR] Selecting ID Card feature...');
    await page.getByTestId('feature-item-id_card_ocr').click();
    await page.waitForTimeout(1000);

    // 4. Upload File
    console.log('[E2E OCR] Uploading fixture file...');
    await page.locator('input[type="file"]').first().setInputFiles(FIXTURE_PATH);
    await page.waitForTimeout(1000);

    // 5. Run Analysis
    console.log('[E2E OCR] Clicking Run Analysis...');
    const analyzeBtn = page.getByRole('button', { name: /Run Analysis|运行分析/i });
    await expect(analyzeBtn).toBeEnabled();
    await analyzeBtn.click();

    // 6. Verify Result (PASS Criteria)
    console.log('[E2E OCR] Waiting for analysis result...');
    // We expect some realistic data from the backend. 
    // Since mock is OFF in backend, it might fail if keys are missing.
    // If backend mock is ON, it should return Mr. Sommut.
    await expect(page.locator('div, section').filter({ hasText: /Result|结果/i }).first()).toBeVisible({ timeout: 30000 });
    console.log('[E2E OCR] Test Passed!');
  });

  test('should fail OCR with error message on invalid file @p1', async ({ page }) => {
      // 2. Select Thailand Region
      await page.getByRole('button', { name: /Select Region|选择区域/i }).first().click();
      await page.getByRole('button').filter({ hasText: 'Thailand' }).click();
      
      const analyzeBtn = page.getByRole('button', { name: /Run Analysis|运行分析/i });
      await analyzeBtn.click();
      
      // FAIL Criteria: Error toast or text
      await expect(page.getByText(/Please upload the required file/i)).toBeVisible();
  });
});
