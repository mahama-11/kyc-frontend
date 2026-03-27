import { test, expect } from '@playwright/test';
import path from 'path';

/**
 * Billing and Usage Synchronization E2E Test
 * Verifies that performing a business operation (OCR) increments the usage count on the Dashboard.
 */
test.describe('Billing and Usage Sync @billing', () => {
  const TEST_EMAIL = `billing-e2e-${Date.now()}@example.com`;
  const TEST_PASSWORD = 'Password123!';
  const FIXTURE_PATH = path.resolve(process.cwd(), 'tests/e2e/fixtures/id_card.jpg');

  test.beforeEach(async ({ page }) => {
    // No need for registration/login anymore
    await page.goto('/#/console');
    await page.waitForLoadState('networkidle');
  });

  test('should increment usage count after performing an OCR operation @p0', async ({ page }) => {
    // 2. Get initial usage count from Dashboard
    await expect(page.locator('h1, h2').filter({ hasText: /Overview|概览/i })).toBeVisible();
    
    // Check the "API Requests (This Month)" in the Plan Card
    const quotaContainer = page.locator('div').filter({ hasText: /API Requests \(This Month\)|本月请求数/i }).last();
    const getCount = async () => {
        const text = await quotaContainer.textContent() || '';
        // Extract the number before the slash. Example: "1,234 / 5,000"
        const match = text.match(/([\d,]+)\s*\//);
        return match ? parseInt(match[1].replace(/,/g, '')) : 0;
    };

    const initialCount = await getCount();
    console.log(`[E2E Billing] Initial count: ${initialCount}`);

    // 3. Perform a REAL OCR operation (backend will return mock result but consume quota)
    await page.goto('/#/playground');
    await page.getByRole('button', { name: /Select Region|选择区域/i }).first().click();
    await page.getByRole('button').filter({ hasText: 'Thailand' }).click();
    await page.waitForTimeout(1000);
    await page.getByTestId('feature-item-id_card_ocr').click();
    await page.locator('input[type="file"]').first().setInputFiles(FIXTURE_PATH);
    await page.getByRole('button', { name: /Run Analysis|运行分析/i }).click();
    
    // Wait for result to ensure usage is logged in backend
    await expect(page.locator('div, section').filter({ hasText: /Result|结果/i }).first()).toBeVisible({ timeout: 30000 });

    // 4. Return to Dashboard and verify increment
    await page.goto('/#/console');
    await expect(page.locator('h1, h2').filter({ hasText: /Overview|概览/i })).toBeVisible();
    
    // Usage count should have increased
    await expect(async () => {
        const currentCount = await getCount();
        console.log(`[E2E Billing] Current count: ${currentCount}`);
        expect(currentCount).toBeGreaterThan(initialCount);
    }).toPass({ timeout: 15000 });
  });
});
