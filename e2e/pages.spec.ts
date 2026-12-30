import { expect, test } from '@playwright/test';
import { collectErrors, expectNoSideScroll, loginByApi } from './helpers';

const PAGES = [
  ['/', '화면에서 보고'],
  ['/products', '상품'],
  ['/products/3', '카페라떼'],
  ['/products/new', '상품 등록'],
  ['/products/3/edit', '상품 수정'],
  ['/orders', '주문'],
  ['/orders/5', 'H00005'],
  ['/dashboard', '대시보드'],
  ['/learn', '위에서부터'],
] as const;

for (const [path, heading] of PAGES) {
  test(`화면: ${path}`, async ({ page }) => {
    const errors = collectErrors(page);
    await loginByApi(page, 'admin');
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(heading);
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
    await expectNoSideScroll(page);
  });
}

test('어두운 화면을 고르면 새로고침해도 그대로다', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('화면 밝기').selectOption({ label: '어둡게' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
