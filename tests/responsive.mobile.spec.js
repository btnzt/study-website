const { test, expect } = require('@playwright/test');

test('mobile menu opens, closes on Escape, and navigates to the case listing', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'モバイルメニュー' });
  const toggle = page.locator('.menu-toggle');

  await expect(nav).toBeHidden();
  await toggle.click();
  await expect(nav).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');

  await page.keyboard.press('Escape');
  await expect(nav).toBeHidden();
  await expect(toggle).toBeFocused();

  await toggle.click();
  await nav.getByRole('link', { name: '大分の管理事例', exact: true }).click();
  await expect(page.getByRole('heading', { name: '大分の賃貸管理事例', level: 1 })).toBeVisible();
  await expect(nav).toBeHidden();
});

test('the mobile hero places the photo under the headline without horizontal overflow', async ({ page }) => {
  await page.goto('/');
  const headline = page.getByRole('heading', { level: 1 });
  const photo = page.getByRole('img', { name: '船越英一郎さん' });

  await expect(photo).toBeVisible();
  const headlineBox = await headline.boundingBox();
  const photoBox = await photo.boundingBox();
  expect(photoBox.y).toBeGreaterThan(headlineBox.y + headlineBox.height);
  const overflows = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflows).toBe(false);
});
