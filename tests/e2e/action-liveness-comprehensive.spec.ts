import { test, expect } from '@playwright/test';

test.describe('ActionLiveness Comprehensive Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    // Mock the backend endpoints
    await page.route(/\/kyc\/liveness\/action\/session$/, async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          code: 0,
          message: 'ok',
          data: {
            actions: ['nod', 'blink'],
            session_id: 's123',
            upload_id: 'u123',
            trace_id: 't123',
            expires_at: new Date(Date.now() + 60000).toISOString(),
          },
        }),
      });
    });

    await page.route(/\/kyc\/liveness\/action\/upload$/, async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          code: 0,
          message: 'ok',
          data: { task_id: 'task123' },
        }),
      });
    });

    // Mock Verify Success
    await page.route(/\/kyc\/liveness\/action\/result/, async route => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
                code: 0,
                message: 'ok',
                data: {
                    passed: true,
                    score: 0.95,
                    action_consistency: 0.9,
                    message: 'Verification Passed',
                    trace_id: 't123'
                },
            }),
        });
    });
  });

  test('Full Flow: Ready -> Recording -> Stop -> Result (Pass)', async ({ page, context }) => {
    // Grant camera permission
    await context.grantPermissions(['camera']);
    
    await page.goto('/#/action-liveness?embed_token=abc123xyz789');

    // 1. Ready State
    await expect(page.getByRole('heading', { name: /Action Liveness Detection|动作活体检测/i })).toBeVisible();
    const startBtn = page.getByRole('button', { name: /Start Verification|开始验证/i });
    await expect(startBtn).toBeVisible();

    // 2. Start Recording
    await startBtn.click();
    
    // Wait for countdown to finish (3s) and recording to start
    await expect(page.locator('video')).toBeVisible({ timeout: 10000 });

    // Wait for the Stop button to appear
    const stopBtn = page.getByRole('button', { name: /Stop|停止/i });
    await expect(stopBtn).toBeVisible({ timeout: 5000 });

    // 3. Stop Recording Manually
    await stopBtn.click();
    
    // 4. Verify Result (Uploading might be too fast to catch)
    // We expect the result to appear eventually
    await expect(page.getByRole('heading', { name: /Verification Passed|Passed/i })).toBeVisible({ timeout: 10000 });
    
    // Verify Retry button is present
    await expect(page.getByRole('button', { name: /Try Again|再试一次/i })).toBeVisible();
  });

  test('Permission Denied -> Fallback Upload', async ({ page, context }) => {
    await page.addInitScript(() => {
        // Mock navigator.mediaDevices.getUserMedia to fail
        if (!navigator.mediaDevices) (navigator as any).mediaDevices = {};
        navigator.mediaDevices.getUserMedia = async () => {
            const err = new Error('Permission denied');
            err.name = 'NotAllowedError';
            throw err;
        };
    });

    await page.goto('/#/action-liveness?embed_token=abc123xyz789');

    // Attempt to start
    const startBtn = page.getByRole('button', { name: /Start Verification|开始验证/i });
    await startBtn.click();
    
    // UploadFallback has text "Select Video File" or "选择视频文件" or similar.
    // Let's look for the file input.
    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached({ timeout: 5000 });
    
    // Create a dummy video file
    const buffer = Buffer.from('dummy video content');
    
    // Upload file
    await fileInput.setInputFiles({
        name: 'test-video.webm',
        mimeType: 'video/webm',
        buffer: buffer
    });

    // Wait for the "Confirm Upload" button to appear and click it
    // The button text is "Upload" or "确认上传"
    // Since "Upload" might match the header "Upload Video", use exact match or button role
    const uploadBtn = page.getByRole('button', { name: /^Upload$|^确认上传$/ });
    await expect(uploadBtn).toBeVisible();
    await uploadBtn.click();

    // Check for result
    await expect(page.getByRole('heading', { name: /Verification Passed|Passed/i })).toBeVisible({ timeout: 10000 });
  });

  test('H5 Embedded Events', async ({ page, context }) => {
    await context.grantPermissions(['camera']);
    
    // Expose function to capture messages
    const messages: any[] = [];
    await page.exposeFunction('onMessageReceived', (msg: any) => {
        messages.push(msg);
    });
    
    await page.addInitScript(() => {
        window.addEventListener('message', (event) => {
            if (event.data && event.data.type && event.data.type.startsWith('liveness:')) {
                 (window as any).onMessageReceived(event.data);
            }
        });
    });

    await page.goto('/#/action-liveness?embed=true&embed_token=abc123xyz789');
    
    // Start
    await page.getByRole('button', { name: /Start Verification|开始验证/i }).click();
    
    // Wait for start event
    await expect.poll(() => messages.some(m => m.type === 'liveness:start')).toBeTruthy();
    
    // Wait for recording to start
    await expect(page.locator('video')).toBeVisible();
    const stopBtn = page.getByRole('button', { name: /Stop|停止/i });
    await expect(stopBtn).toBeVisible();
    
    // Stop recording
    await stopBtn.click();
    
    // Wait for uploaded event
    await expect.poll(() => messages.some(m => m.type === 'liveness:uploaded')).toBeTruthy();
    
    // Wait for status verifying
    await expect.poll(() => messages.some(m => m.type === 'liveness:status' && m.status === 'verifying')).toBeTruthy();
    
    // Wait for done event
    await expect.poll(() => messages.some(m => m.type === 'liveness:done')).toBeTruthy();
    
    // Check final result in event
    const doneMsg = messages.find(m => m.type === 'liveness:done');
    expect(doneMsg.result.passed).toBe(true);
  });

});
