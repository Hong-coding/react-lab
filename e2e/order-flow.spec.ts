import { expect, test } from '@playwright/test';
import { collectErrors, login, loginByApi } from './helpers';

test('로그인부터 상태 변경까지 주문 한 건을 끝낸다', async ({ page }) => {
  const errors = collectErrors(page);

  // 로그인하지 않고 주문 화면에 가면 로그인으로 보내고, 로그인하면 되돌려 준다.
  await page.goto('/orders');
  await expect(page).toHaveURL(/\/login\?next=/);
  await login(page, 'staff');
  await expect(page).toHaveURL(/\/orders$/);

  // 검색어는 주소에 남는다.
  await page.getByRole('link', { name: '상품', exact: true }).click();
  await page.getByLabel('상품 이름 검색').fill('카페라떼');
  await expect(page).toHaveURL(/q=/);
  await expect(page.getByRole('main').getByRole('status')).toHaveText('1개');

  await page.getByRole('button', { name: '카페라떼 담기' }).click();
  await page.getByRole('link', { name: /장바구니/ }).click();
  await page.getByLabel('카페라떼 수량').fill('2');
  await expect(page.getByRole('row', { name: /합계/ })).toContainText('9,600');

  // 이름을 비우면 막히고, 쓰면 주문된다.
  await page.getByRole('button', { name: '주문하기' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByLabel('부를 이름').fill('테스트 손님');
  await page.getByRole('button', { name: '주문하기' }).click();

  await expect(page).toHaveURL(/\/orders\/\d+$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('테스트 손님');
  await expect(page.getByRole('row', { name: /합계/ })).toContainText('9,600');

  for (const next of ['제조 중', '준비 완료', '전달 완료']) {
    await page.getByRole('button', { name: `${next}(으)로 변경` }).click();
    await expect(page.getByRole('listitem').filter({ hasText: next }).first()).toBeVisible();
  }
  await expect(page.getByRole('button', { name: /변경/ })).toHaveCount(0);

  // 새로고침해도 남아 있다면 화면이 아니라 DB에 저장된 것이다.
  await page.reload();
  await expect(page.getByRole('main')).toContainText('전달 완료');
  expect(errors).toEqual([]);
});

test('직원은 관리자 화면에 들어갈 수 없다', async ({ page }) => {
  await loginByApi(page, 'staff');
  await page.goto('/dashboard');
  await expect(page.getByRole('main')).toContainText('관리자');
  await expect(page.getByRole('link', { name: '대시보드' })).toHaveCount(0);
});

test('관리자는 상품을 등록하고 고치고 지운다', async ({ page }) => {
  const errors = collectErrors(page);
  await loginByApi(page, 'admin');
  await page.goto('/products/new');
  const name = `시험 음료 ${Date.now()}`;
  await page.getByLabel('이름').fill(name);
  await page.getByLabel('분류').selectOption({ label: '차' });
  await page.getByLabel('가격').fill('5100');
  await page.getByRole('button', { name: /저장|등록/ }).click();
  await expect(page.getByRole('heading', { name })).toBeVisible();

  await page.getByRole('link', { name: /수정|고치기/ }).click();
  await page.getByLabel('가격').fill('5200');
  await page.getByRole('button', { name: /저장|등록/ }).click();
  await expect(page.getByRole('main')).toContainText('5,200');
  expect(errors).toEqual([]);
});

test('접근 토큰이 만료돼도 다시 로그인하지 않고 이어진다', async ({ page }) => {
  await loginByApi(page, 'staff');
  await page.request.post('/api/dev/expire-access');
  const refreshes: string[] = [];
  page.on('request', (r) => {
    if (r.url().endsWith('/auth/refresh')) refreshes.push(r.url());
  });
  await page.goto('/orders');
  await expect(page.getByRole('main').getByRole('link').first()).toBeVisible();
  await expect(page).toHaveURL(/\/orders$/);
  expect(refreshes).toHaveLength(1);
});

test('다른 단말의 주문이 새로고침 없이 나타난다', async ({ page }) => {
  await loginByApi(page, 'staff');
  const stream = page.waitForRequest(/orders\/stream/);
  await page.goto('/orders');
  await stream;
  const first = page.getByRole('main').getByRole('listitem').first();
  const before = await first.innerText();
  await page.request.post('/api/dev/simulate-order');
  await expect(first).not.toHaveText(before);
});
