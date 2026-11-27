const { test, expect } = require('@playwright/test');

test('desktop header exposes the navigation and opens the case listing', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'メニューを開く' })).toBeHidden();
  const nav = page.getByRole('navigation', { name: 'メインメニュー' });
  await expect(nav).toBeVisible();
  await nav.getByRole('link', { name: '管理事例', exact: true }).click();
  await expect(page.getByRole('heading', { name: '大分の賃貸管理事例', level: 1 })).toBeVisible();
});
