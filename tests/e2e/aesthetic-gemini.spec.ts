import { test, expect } from '@playwright/test';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

test.describe('Aesthetic check (Gemini 3 Pro, optional)', () => {
  test('rates page screenshot aesthetics when GEMINI_API_KEY is set', async ({ page }) => {
    test.skip(!GEMINI_API_KEY, 'GEMINI_API_KEY not provided, skipping aesthetic check');
    await page.goto('/#/action-liveness?embed_token=abc123xyz789');
    await page.waitForLoadState('domcontentloaded');
    const shot = await page.screenshot({ fullPage: true });
    // Simple REST call to Gemini (generic endpoint; adjust per deployment)
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=' + GEMINI_API_KEY, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: 'Rate the UI aesthetics (0-10) and list 3 improvements succinctly.' },
            { inline_data: { mime_type: 'image/png', data: shot.toString('base64') } }
          ]
        }]
      })
    });
    expect(res.ok).toBeTruthy();
    const json = await res.json();
    // Basic check: has candidates and text
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    expect(text.length).toBeGreaterThan(10);
  });
});
