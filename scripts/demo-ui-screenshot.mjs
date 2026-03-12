import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const url = 'http://localhost:3000/#/action-liveness?embed_token=abc123xyz789';
const screenshotPath = '/Users/bytedance/Documents/project/go/v/v-frontend/test-results/demo-ui.png';

async function run() {
  // 确保目录存在
  const dir = path.dirname(screenshotPath);
  fs.mkdirSync(dir, { recursive: true });

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    permissions: ['camera'],
  });
  const page = await context.newPage();

  await page.goto(url, { waitUntil: 'domcontentloaded' });

  // 点击“开始验证”（若存在）
  const startBtn = page.getByRole('button', { name: /Start Verification|开始验证/i });
  try {
    if (await startBtn.isVisible()) {
      await startBtn.click();
    }
  } catch (e) {
    // 忽略不可见或未找到的情况
  }

  // 等待遮罩出现（轻量等待，避免过度绑定具体选择器）
  await page.waitForTimeout(800);

  // 保存截图
  await page.screenshot({ path: screenshotPath, fullPage: true });

  await browser.close();
}

run().catch((err) => {
  console.error('demo-ui-screenshot failed:', err);
  process.exit(1);
});
