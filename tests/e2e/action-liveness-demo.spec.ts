import { test, expect } from '@playwright/test';

test.describe('ActionLiveness demo (step-by-step)', () => {
  test('navigate, start, show verifying overlay with pauses', async ({ page, context }) => {
    await context.grantPermissions(['camera']);
    await page.goto('/#/action-liveness?embed_token=abc123xyz789');
    await page.waitForTimeout(1200);
    await expect(page.getByRole('heading', { name: /Action Liveness Detection|动作活体检测/i })).toBeVisible();
    await page.screenshot({ path: 'test-results/demo-step-1.png', fullPage: true });

    const startBtn = page.getByRole('button', { name: /Start Verification|开始验证/i });
    if (await startBtn.isVisible()) {
      await startBtn.click();
    }
    await page.waitForTimeout(1500);
    await page.screenshot({ path: 'test-results/demo-step-2.png', fullPage: true });

    // Simulate verifying overlay presence by waiting and capturing evidence
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'test-results/demo-step-3.png', fullPage: true });
  });
});
