import { readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { collectErrors, expectNoSideScroll, loginByApi } from './helpers';

const TOPICS = readdirSync('apps/web/src/learn/topics');

for (const slug of TOPICS) {
  test(`학습: ${slug}`, async ({ page }) => {
    const errors = collectErrors(page);
    // 로그인이 있어야 하는 예제까지 모두 그려지게 합니다.
    await loginByApi(page, 'staff');
    await page.goto(`/learn/${slug}`);
    await expect(page.getByRole('heading', { name: '직접 고쳐 보기' })).toBeVisible();
    await expect(page.getByText('소스를 찾을 수 없습니다')).toHaveCount(0);
    await expect(page.getByText('예제가 멈췄습니다')).toHaveCount(0);
    await page.waitForTimeout(300);
    expect(errors, '페이지를 열었을 때').toEqual([]);

    const run = page.getByRole('button', { name: '두 예제 실행하기' });
    for (let i = await run.count(); i > 0; i--) await run.first().click();
    await page.waitForTimeout(700);
    expect(errors, '실수 예제를 실행했을 때').toEqual([]);
    await expectNoSideScroll(page);
  });
}
