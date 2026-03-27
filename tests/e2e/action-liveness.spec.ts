import { test, expect } from '@playwright/test';

test.describe('ActionLiveness page (MVP)', () => {
  test('loads and shows main controls', async ({ page }) => {
    await page.goto('/#/action-liveness?embed_token=abc123xyz789');
    await expect(page).toHaveURL(/action-liveness/);
    await expect(page.getByRole('heading', { name: /Action Liveness Detection|动作活体检测/i })).toBeVisible();
  });
});
