import { test, expect } from '@playwright/test';

/**
 * H5 Liveness Recorder E2E Test
 * This test uses a fake camera device to simulate a real user interaction.
 */
test.describe('H5 Liveness Recorder - Real Flow @liveness', () => {
  test.beforeEach(async ({ page }) => {
    // No need for registration/login anymore, storageState is used from setup
    await page.goto('/#/playground');
    await page.waitForLoadState('networkidle');
  });

  test('should complete the full liveness flow from Playground @p0', async ({ page }) => {
    console.log('[E2E Liveness] Starting Liveness test from Playground...');
    // 2.1 Select a Region
    console.log('[E2E Liveness] Selecting Thailand region...');
    await page.getByRole('button', { name: /Select Region|选择区域/i }).first().click();
    await page.getByRole('button').filter({ hasText: 'Thailand' }).click();
    await page.waitForTimeout(1000);
    
    // 2.2 Select Action Liveness from sidebar
    console.log('[E2E Liveness] Selecting Action Liveness feature...');
    await page.getByTestId('feature-item-action_liveness').click();
    await page.waitForTimeout(2000);
    
    // 3. Start Recording Flow from IntroView
    console.log('[E2E Liveness] Clicking Start Verification...');
    const startBtn = page.getByRole('button', { name: /Start Verification|开始验证/i });
    await startBtn.click();

    // 4. Verify Camera Preview is visible in RecorderView
    console.log('[E2E Liveness] Waiting for Camera to be ready...');
    const video = page.locator('video');
    await expect(video).toBeVisible({ timeout: 15000 });

    // 5. Observe Action Instructions
    console.log('[E2E Liveness] Waiting for Countdown/Recording to start...');
    await expect(page.locator('div, span, p').filter({ hasText: /^[123]$|Recording|正在录制|กำลังบันทึก/i }).first()).toBeVisible({ timeout: 15000 });

    // 6. Wait for Uploading/Verifying state
    console.log('[E2E Liveness] Recording in progress... waiting for completion (Expected ~6s)');
    const recordingStartTime = Date.now();
    await expect(page.locator('div, span, p').filter({ hasText: /Uploading|Verifying|上传|验证/i }).first()).toBeVisible({ timeout: 35000 });
    const recordingDuration = (Date.now() - recordingStartTime) / 1000;
    console.log(`[E2E Liveness] Recording took ${recordingDuration.toFixed(1)}s`);

    // 7. Check for Final Result (Real backend)
    console.log('[E2E Liveness] Verification in progress... waiting for result');
    const resultLocator = page.locator('div, span, p').filter({ 
      hasText: /Verification Passed|Verification Failed|验证通过|验证失败|Liveness Score|活体得分/i 
    });
    await expect(resultLocator.first()).toBeVisible({ timeout: 60000 });
    
    const resultText = await resultLocator.first().textContent();
    console.log(`[E2E Liveness] Final Result: ${resultText}`);

    if (resultText?.match(/Failed|失败/i)) {
      const errorDetail = await page.locator('.text-sm').textContent();
      console.log(`[E2E Liveness] Verification failed with detail: ${errorDetail}`);
      if (errorDetail?.match(/Internal Error|Database|Connection/i)) {
        throw new Error(`Controllable Internal Failure detected: ${errorDetail}`);
      }
    } else {
      await expect(page.getByText(/Liveness Score|活体得分/i)).toBeVisible();
      console.log('[E2E Liveness] Test Passed!');
    }
  });
});
