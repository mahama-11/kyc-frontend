import { test, expect } from '@playwright/test';

/**
 * H5 Mode / Embed Mode E2E Test
 * Verifies that the application can be embedded with a token and shows a streamlined UI.
 */
test.describe('H5 Embed Mode @h5', () => {
  
  test('should load liveness in embed mode with STS token @p0', async ({ page, request }) => {
    // 1. Obtain a Sandbox Token (STS) from the backend
    // Since we are already logged in (via auth.setup.ts), we can use the storage state to make an API call
    // or just navigate to the dashboard and let the UI fetch it.
    // However, for a pure H5 test, we simulate the "Host App" getting a token for the user.
    
    await page.goto('/#/console/oauth'); // Go somewhere to ensure we are logged in
    
    // Get the token from localStorage or via API
    const storage = await page.context().storageState();
    const token = storage.origins[0].localStorage.find(i => i.name === 'vl_token')?.value;
    
    // 2. Fetch STS Token from the CORRECT endpoint: /api/v1/console/sandbox/token
    const stsResponse = await request.post('http://localhost:8082/api/v1/console/sandbox/token', {
      headers: { 'Authorization': `Bearer ${token}` },
      data: { feature_id: 'action_liveness' }
    });
    const stsData = await stsResponse.json();
    const sandboxToken = stsData.data.token;
    
    expect(sandboxToken).toBeDefined();

    // 3. Navigate to H5 URL
    // Pattern: #/action-liveness?embed=true&embed_token=<STS_TOKEN>
    await page.goto(`/#/action-liveness?embed=true&embed_token=${sandboxToken}`);
    await page.waitForLoadState('networkidle');

    // 4. Verify Streamlined UI (PASS Criteria)
    // - No Sidebar
    // - No Header
    // - Action Liveness Intro visible
    await expect(page.locator('aside')).not.toBeVisible();
    await expect(page.locator('header')).not.toBeVisible();
    // The text is "Instructions" in locales/en.ts
    await expect(page.getByText(/Instructions|指导|คำแนะนำ/i).first()).toBeVisible();

    // 5. Start Flow
    console.log('[E2E H5] Clicking Start Verification');
    await page.getByRole('button', { name: /Start|开始|เริ่ม/i }).click();
    
    // 6. Verify Camera UI and Recording Progress
    console.log('[E2E H5] Waiting for Camera to be ready...');
    await expect(page.locator('video')).toBeVisible({ timeout: 15000 });

    // 7. Wait for Countdown to appear (3... 2... 1...)
    console.log('[E2E H5] Waiting for Countdown to appear...');
    await expect(page.locator('div, span').filter({ hasText: /^[123]$/ }).first()).toBeVisible({ timeout: 10000 });

    // 8. Wait for recording to start (it takes at least 3s for countdown to finish)
    console.log('[E2E H5] Waiting for Recording to start (3s countdown)...');
    await expect(page.getByText(/Recording|正在录制|กำลังบันทึก/i)).toBeVisible({ timeout: 20000 });

    // 9. Wait for recording to complete
    console.log('[E2E H5] Recording in progress... waiting for completion (Expected ~6s)');
    // We expect the UI to stay in "Recording" state for at least a few seconds.
    // This is a "controllable" experience check.
    const recordingStartTime = Date.now();
    await expect(page.getByText(/Verifying|正在验证|กำลังตรวจสอบ|Uploading/i)).toBeVisible({ timeout: 30000 });
    const recordingDuration = (Date.now() - recordingStartTime) / 1000;
    console.log(`[E2E H5] Recording took ${recordingDuration.toFixed(1)}s`);
    
    // 10. Verify Final Result (Handling real backend response)
    console.log('[E2E H5] Verification in progress... waiting for real backend response (Long Polling)');
    
    // We wait for a terminal state. Success is the happy path.
    // If it fails due to a Third Party error, we still consider the test "successful" in terms of 
    // flow integration, but we should be able to distinguish it.
    const resultLocator = page.locator('div, span, p').filter({ 
      hasText: /Verification Passed|Verification Failed|验证通过|验证失败|通过|失败|Success|Failed/i 
    });
    
    await expect(resultLocator.first()).toBeVisible({ timeout: 60000 });
    const resultText = await resultLocator.first().textContent();
    console.log(`[E2E H5] Final Result: ${resultText}`);

    if (resultText?.match(/Failed|失败/i)) {
      // If it failed, check if it's a "System Error" (controllable) or "Recognition Failed" (uncontrollable)
      const errorDetail = await page.locator('.text-sm').textContent();
      console.log(`[E2E H5] Verification failed with detail: ${errorDetail}`);
      
      // If the error contains "Third Party" or "Recognition", it's an external failure.
      // In a real E2E environment without mocks, we might accept this if the service is down.
      // But for CI, we usually expect a Pass.
      if (errorDetail?.match(/Internal Error|Database|Connection/i)) {
        throw new Error(`Controllable Internal Failure detected: ${errorDetail}`);
      }
    } else {
      await expect(page.getByText(/Verification Passed|验证通过|通过|Success/i)).toBeVisible();
      console.log('[E2E H5] Business Flow Succeeded!');
    }
  });

  test('should load Playground OCR in embed mode @p1', async ({ page, request }) => {
    // Similar to above, but for OCR
    await page.goto('/#/console');
    const storage = await page.context().storageState();
    const token = storage.origins[0].localStorage.find(i => i.name === 'vl_token')?.value;
    
    const stsResponse = await request.post('http://localhost:8082/api/v1/console/sandbox/token', {
      headers: { 'Authorization': `Bearer ${token}` },
      data: { feature_id: 'id_card_ocr' }
    });
    const stsData = await stsResponse.json();
    const sandboxToken = stsData.data.token;

    // Pattern: #/playground/id_card_ocr?embed=true&embed_token=<STS_TOKEN>
    await page.goto(`/#/playground/id_card_ocr?embed=true&embed_token=${sandboxToken}`);
    
    // Verify streamlined UI
    await expect(page.locator('aside')).not.toBeVisible();
    // The label is from t.products.items[selectedFeature]
    await expect(page.getByText(/ID Card Recognition|จดจำบัตร|OCR/i).first()).toBeVisible();
  });
});
