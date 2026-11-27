const { test, expect } = require('@playwright/test');

const pages = [
  ['/', /オーナー様の/],
  ['/case', '大分の賃貸管理事例'],
  ['/case/oita-renovation', /改修後30日で満室に/],
  ['/interviews', /オーナー様の声/],
  ['/news', 'お知らせ'],
  ['/contact', '賃貸管理のご相談'],
  ['/cookie-policy', 'サイトのご利用について'],
];

test('all seven pages render their main heading without browser errors', async ({ page, baseURL }) => {
  const errors = [];
  const failedResources = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (new URL(response.url()).origin === baseURL && response.status() >= 400) {
      failedResources.push(response.status() + ' ' + response.url());
    }
  });

  for (const [url, heading] of pages) {
    await test.step(url, async () => {
      const response = await page.goto(url);
      expect(response.status()).toBe(200);
      await expect(page.getByRole('main').getByRole('heading', { name: heading, level: 1 })).toBeVisible();
    });
  }

  expect(errors).toEqual([]);
  expect(failedResources).toEqual([]);
});

test('homepage renders the logo, banner photo, and Japanese fonts', async ({ page }) => {
  await page.goto('/');
  const logo = page.getByRole('banner').getByRole('img', { name: /アパマンショップ/ });
  const photo = page.getByRole('img', { name: '船越英一郎さん' });

  for (const image of [logo, photo]) {
    await expect(image).toBeVisible();
    await expect.poll(() => image.evaluate((node) => node.complete && node.naturalWidth > 0)).toBe(true);
  }

  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((font) => font.status === 'loaded').map((font) => font.family);
  });
  expect(fonts.join(' ')).toContain('Noto Sans JP');
  expect(fonts.join(' ')).toContain('Noto Serif JP');
});

test('service dialog passes the selected service to the consultation form', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /賃貸管理.*管理の委託/ }).click();

  const dialog = page.getByRole('dialog', { name: '賃貸管理のご相談' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('管理会社の変更・引き継ぎ')).toBeVisible();
  await dialog.getByRole('link', { name: /賃貸管理について相談する/ }).click();

  await expect(page).toHaveURL(/\/contact\.html\?service=management$/);
  await expect(page.getByRole('radio', { name: '賃貸管理・管理会社の変更' })).toBeChecked();
});

test('survey and FAQ open and close as dialogs', async ({ page }) => {
  await page.goto('/');

  for (const [button, title] of [
    [/調査概要を見る/, '各No.1表記の調査概要'],
    [/管理会社変更のよくある質問/, '管理会社変更のよくある質問'],
  ]) {
    await page.getByRole('button', { name: button }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: title, exact: true })).toBeVisible();
    await dialog.getByRole('button', { name: '閉じる' }).click();
    await expect(dialog).toBeHidden();
  }
});

test('news filters update the displayed rows and the result count', async ({ page }) => {
  await page.goto('/news');
  const rows = page.locator('main .news-row:visible');
  const count = page.locator('main .news-count');

  for (const [label, total] of [['お知らせ', 2], ['管理事例', 1], ['全て', 3]]) {
    const filter = page.getByRole('button', { name: label, exact: true });
    await filter.click();
    await expect(filter).toHaveAttribute('aria-pressed', 'true');
    await expect(rows).toHaveCount(total);
    await expect(count).toHaveText(total + '件のお知らせ');
  }
});

test('project photo tabs respond to the keyboard and the image can be enlarged', async ({ page }) => {
  await page.goto('/case/oita-renovation');

  const room = page.getByRole('tab', { name: '居室', exact: true });
  const kitchen = page.getByRole('tab', { name: 'キッチン', exact: true });
  await expect(room).toHaveAttribute('aria-selected', 'true');

  await room.focus();
  await room.press('ArrowRight');
  await expect(kitchen).toBeFocused();
  await expect(kitchen).toHaveAttribute('aria-selected', 'true');
  const panel = page.getByRole('tabpanel', { name: 'キッチン' });
  const before = panel.getByRole('button', { name: '施工前のキッチン写真を拡大' });
  await expect(before.getByRole('img')).toHaveAttribute('src', /case-2\.jpg$/);

  await before.click();
  const viewer = page.locator('#photo-dialog');
  await expect(viewer).toBeVisible();
  await expect(viewer.getByRole('img')).toHaveAttribute('src', /case-2\.jpg$/);
  await viewer.getByRole('button', { name: '写真を閉じる' }).click();
  await expect(viewer).toBeHidden();
});

test('the case consultation link retains the context of the selected project', async ({ page }) => {
  await page.goto('/case/oita-renovation');
  await page.getByRole('link', { name: /この事例について相談する/ }).click();
  await expect(page).toHaveURL(/\/contact\.html\?case=oita-renovation$/);
  await expect(page.locator('#case-context')).toContainText('大分市の管理事例');
});
