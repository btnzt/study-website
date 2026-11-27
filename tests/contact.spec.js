const { test, expect } = require('@playwright/test');

const sample = {
  address: '大分市中央町 1-2-3（テスト）',
  name: 'テスト 太郎',
  email: 'playwright@example.invalid',
  phone: '00000000000',
};

test('the consultation form shows only local offices until the user expands the list', async ({ page }) => {
  await page.goto('/contact');
  const results = page.locator('.office-grid article:visible');
  const toggle = page.getByRole('button', { name: 'ほかの市の店舗も見る' });

  await expect(results).toHaveCount(0);
  await page.getByLabel(/物件のある市町村/).selectOption('beppu');
  await expect(results).toHaveCount(1);
  await expect(results.first()).toContainText('別府店');
  await toggle.click();
  await expect(results).toHaveCount(7);
  await expect(page.locator('#show-all-offices')).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#show-all-offices').click();
  await expect(results).toHaveCount(1);
});

test('the consultation form validates, previews, and lets the user edit without sending', async ({ page, baseURL }) => {
  const unexpectedRequests = [];
  await page.route('**/*', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const isRead = ['GET', 'HEAD'].includes(request.method());
    if (isRead && url.origin === baseURL && !url.pathname.startsWith('/api/')) {
      await route.continue();
      return;
    }

    unexpectedRequests.push(request.method() + ' ' + url.pathname);
    await route.abort();
  });

  await page.goto('/contact?service=management');
  const form = page.locator('#inquiry-form');
  const area = form.getByLabel(/物件のある市町村/);
  const reviewButton = form.getByRole('button', { name: /入力内容を確認する/ });
  const review = page.locator('#inquiry-confirm');

  await reviewButton.click();
  await expect(review).toBeHidden();
  await expect(area).toBeFocused();

  await area.selectOption('beppu');
  await form.locator('label[for="office-aic-beppu"]').click();
  await expect(form.locator('#office-aic-beppu')).toBeChecked();
  await expect(page.locator('#selected-office')).toContainText('アパマンショップ別府店');

  await form.getByLabel(/物件の住所/).fill(sample.address);
  await form.getByLabel(/^お名前/).fill(sample.name);
  await form.getByLabel(/メールアドレス/).fill(sample.email);
  await form.getByText('電話', { exact: true }).click();
  const phone = form.getByLabel(/^電話番号/);
  await expect(phone).toHaveJSProperty('required', true);
  await phone.fill(sample.phone);
  await form.getByText(/個人情報の取り扱いに同意する/).click();
  await reviewButton.click();

  await expect(review).toBeVisible();
  await expect(review.getByRole('heading')).toBeFocused();
  await expect(review.getByText(sample.email, { exact: true })).toBeVisible();
  await expect(review.getByRole('button', { name: /この内容で送信する/ })).toBeDisabled();

  await review.getByRole('button', { name: '入力内容を修正する' }).click();
  await expect(review).toBeHidden();
  await expect(form.getByLabel(/^お名前/)).toHaveValue(sample.name);
  await expect(form.getByLabel(/メールアドレス/)).toHaveValue(sample.email);
  await expect(page).toHaveURL(/\/contact\?service=management$/);
  expect(unexpectedRequests).toEqual([]);
});
