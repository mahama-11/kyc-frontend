import { test, expect } from '@playwright/test';

/**
 * 冒烟测试：验证核心页面的可访问性
 * 这是一个轻量级的测试，不依赖复杂业务逻辑
 */
test.describe('Smoke Test - Core Pages @smoke', () => {
  
  test('should load home page successfully @p0', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { name: /Localized AI E-KYC/i })).toBeVisible();
  });

  test('should load login page @p0', async ({ page }) => {
    await page.goto('/#/login');
    await expect(page.locator('h2').filter({ hasText: /Welcome|登录|Sign in/i }).first()).toBeVisible({ timeout: 15000 });
  });

  test('should show products menu @p1', async ({ page }) => {
    await page.goto('/');
    const productsMenu = page.locator('nav, header').getByText(/Products|产品/i).first();
    await productsMenu.hover();
    await page.waitForTimeout(1000);
    await expect(page.locator('div, a').filter({ hasText: /Liveness|活体|OCR/i }).first()).toBeVisible();
  });

  test('should show language switcher @p1', async ({ page }) => {
    await page.goto('/');
    const langBtn = page.locator('button, div').filter({ hasText: /EN|中文|ไทย/ }).first();
    await expect(langBtn).toBeVisible();
  });
});
