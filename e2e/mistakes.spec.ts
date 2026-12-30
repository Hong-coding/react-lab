import { expect, test, type Locator } from '@playwright/test';
import { loginByApi } from './helpers';

/**
 * 학습 화면의 "잘못된 예"가 정말 잘못 움직이고 "고친 예"는 제대로 움직이는지 확인합니다.
 * React가 바뀌어 잘못된 예가 멀쩡해지면 해설이 거짓말이 되므로, 그 순간을 이 테스트가 알려 줍니다.
 */
type Check = (box: Locator, good: boolean) => Promise<void>;

const button = (box: Locator, name: string | RegExp) => box.getByRole('button', { name });
const badge = (box: Locator) => box.locator('[data-render-badge]');
/** 배지의 "3회"에서 숫자만 읽습니다. */
const renders = async (box: Locator) =>
  Number(/(\d+)회/.exec((await badge(box).textContent()) ?? '')?.[1]);
/** 어떤 조작이 렌더를 몇 번 일으켰는지 잽니다. */
async function rendersBy(box: Locator, action: () => Promise<unknown>) {
  await expect(badge(box)).toContainText('회');
  // 늦게 도착한 응답이 일으킨 렌더가 섞이지 않게, 숫자가 멈춘 뒤에 잽니다.
  await box.page().waitForLoadState('networkidle');
  let before = await renders(box);
  for (let now = -1; now !== before;) {
    before = await renders(box);
    await box.page().waitForTimeout(300);
    now = await renders(box);
  }
  await action();
  await box.page().waitForTimeout(200);
  return (await renders(box)) - before;
}

const CHECKS: Record<string, Check> = {
  'jsx-components': async (box, good) => {
    await box.getByLabel('이름').fill('하늘');
    await button(box, /수량/).click();
    await expect(box.getByLabel('이름')).toHaveValue(good ? '하늘' : '');
  },
  'state-events': async (box, good) => {
    await button(box, '휘핑 추가').click();
    await expect(box.locator('span')).toHaveText(good ? '시럽, 휘핑' : '시럽');
  },
  'conditional-lists': async (box, good) => {
    await box.getByLabel('하늘 메모').fill('창가');
    await button(box, '맨 앞에 손님 추가').click();
    await expect(box.getByLabel('하늘 메모')).toHaveValue(good ? '창가' : '');
  },
  inputs: async (box, good) => {
    await box.getByLabel('쿠폰 번호').fill('A1');
    await button(box, '지우기').click();
    await expect(box.getByLabel('쿠폰 번호')).toHaveValue(good ? '' : 'A1');
  },
  'lifting-state': async (box, good) => {
    await button(box, '500원 할인').click();
    await expect(box.locator('strong')).toHaveText(good ? /3,?500원/ : /4,?000원/);
  },
  'use-effect': async (box, good) => {
    for (let i = 0; i < 5; i++) await button(box, /음량/).click();
    await box.page().waitForTimeout(1600);
    const rings = Number(/\d+/.exec((await box.locator('.num').textContent()) ?? '')?.[0]);
    if (good) expect(rings).toBeLessThanOrEqual(3);
    else expect(rings).toBeGreaterThan(5);
  },
  'no-effect': async (box, good) => {
    const count = await rendersBy(box, () => box.getByLabel('메뉴 찾기').fill('라'));
    expect(count).toBe(good ? 1 : 2);
  },
  'use-ref': async (box, good) => {
    await button(box, '좋아요').click();
    await expect(box.locator('.num')).toHaveText(good ? '1' : '0');
  },
  'use-reducer': async (box, good) => {
    for (const name of ['결제', '실패', '결제', '성공']) {
      await box.getByRole('button', { name, exact: true }).click();
    }
    await expect(box.locator('p')).toHaveCount(good ? 1 : 3);
  },
  'use-context': async (box, good) => {
    const count = await rendersBy(box, () => box.getByLabel('메모').fill('가'));
    expect(count).toBe(good ? 0 : 1);
  },
  'memo-callback': async (box, good) => {
    const count = await rendersBy(box, () => button(box, /상관없는 숫자/).click());
    expect(count).toBe(good ? 0 : 1);
  },
  'use-id': async (box, good) => {
    await box.getByText('소식을 받겠습니다').click();
    // 두 예제가 함께 켜져 있으므로 이 상자 안의 둘째 칸만 봅니다.
    await expect(box.getByRole('checkbox').nth(1)).toBeChecked({ checked: good });
  },
  'custom-hooks': async (box, good) => {
    await button(box, '들어가기').click();
    if (good) await expect(box).toContainText('하늘 님 반갑습니다');
    else await expect(box.getByRole('alert')).toContainText('예제가 멈췄습니다');
  },
  react19: async (box, good) => {
    await button(box, /좋아요/).click();
    await box.page().waitForTimeout(300);
    await expect(button(box, /좋아요/)).toHaveAttribute('aria-pressed', String(good), {
      timeout: 200,
    });
  },
  'state-compare': async (box, good) => {
    await button(box, '하나 더').click();
    await button(box, '한 잔으로').click();
    await expect(box.locator('.num')).toContainText(good ? '= 4,000원' : '= 8,000원');
  },
  zustand: async (box, good) => {
    const count = await rendersBy(box, () => button(box, '방문 횟수만 늘리기').click());
    expect(count).toBe(good ? 0 : 1);
  },
  'server-state': async (box, good) => {
    const top = box.locator('strong');
    await expect(top).toContainText(/메모 [1-9]/);
    const before = await top.textContent();
    await button(box, '추가').click();
    await box.page().waitForTimeout(800);
    if (good) await expect(top).not.toHaveText(before ?? '');
    else await expect(top).toHaveText(before ?? '');
  },
  'url-state': async (box, good) => {
    await button(box, '위치').click();
    await button(box, '후기').click();
    await button(box, '예제 뒤로 가기').click();
    await expect(box.getByLabel('예제 주소')).toContainText('위치');
    await expect(box.getByText(good ? '위치 화면' : '후기 화면')).toBeVisible();
  },
  'nested-routes': async (box, good) => {
    await box.getByLabel('메모').fill('창가');
    await box.getByRole('link', { name: '빵' }).click();
    await expect(box.getByText('빵 화면')).toBeVisible();
    await expect(box.getByLabel('메모')).toHaveValue(good ? '창가' : '');
  },
  'route-params': async (box, good) => {
    await box.getByLabel('요청').fill('물');
    await box.getByRole('link', { name: '2번' }).click();
    await expect(box.locator('strong')).toHaveText(good ? '2번 테이블' : '1번 테이블');
    await expect(box.getByLabel('요청')).toHaveValue(good ? '' : '물');
  },
  'protected-routes': async (box, good) => {
    // 확인이 끝난 뒤에는 둘 다 같아야 합니다. 다른 것은 기다리는 동안입니다.
    if (good) await expect(box.getByText('로그인해 주세요')).toHaveCount(0);
    else await expect(box.getByText('로그인해 주세요')).toBeVisible();
    await expect(box.getByText('하늘 님의 주문 목록')).toBeVisible();
  },
  'lazy-errors': async (box, good) => {
    await expect(box.getByRole('textbox')).toBeVisible();
    await button(box, /숫자/).click();
    await expect(box.getByText('불러오는 중')).toBeVisible({ visible: !good, timeout: 500 });
  },
  'loader-action': async (box, good) => {
    const text = box.getByText(/받는 데 \d+ms/);
    await expect(text).toBeVisible();
    const ms = Number(/(\d+)ms/.exec((await text.textContent()) ?? '')?.[1]);
    if (good) expect(ms).toBeLessThan(1500);
    else expect(ms).toBeGreaterThan(1600);
  },
  'use-blocker': async (box, good) => {
    await box.getByLabel('글', { exact: true }).fill('초안');
    await box.getByRole('link', { name: '나가기' }).click();
    await expect(box.getByLabel('예제 주소')).toHaveText(good ? '/write' : '/');
  },
  'fetch-basics': async (box, good) => {
    await button(box, /커피/).click();
    await button(box, /차/).click();
    await box.page().waitForTimeout(2600);
    await expect(box.locator('strong')).toHaveText('고른 것: 차');
    // 새 상품이 먼저 나오므로, 차 목록의 첫 상품은 밀크티입니다.
    if (good) await expect(box).toContainText('밀크티');
    else await expect(box).not.toContainText('밀크티');
  },
  'query-basics': async (box, good) => {
    const names = box.locator('.stack > span');
    await expect(names).not.toHaveText('불러오는 중');
    const before = (await names.textContent()) ?? '';
    await button(box, '빵').click();
    await box.page().waitForTimeout(500);
    if (good) await expect(names).not.toHaveText(before);
    else await expect(names).toHaveText(before);
  },
  mutations: async (box, good) => {
    const text = box.locator('span');
    await expect(text).toContainText(/번호 \d+/);
    const before = /번호 \d+/.exec((await text.textContent()) ?? '')?.[0] ?? '';
    await button(box, '추가').click();
    await expect(text).toContainText('저장됨');
    await box.page().waitForTimeout(400);
    if (good) await expect(text).not.toContainText(before);
    else await expect(text).toContainText(before);
  },
  'infinite-scroll': async (box, good) => {
    await expect(box.getByRole('listitem').first()).toBeVisible();
    await box.page().waitForTimeout(400);
    await expect(box.getByRole('listitem')).toHaveCount(good ? 3 : 6);
  },
  'token-refresh': async (box, good) => {
    await button(box, /만료됨/).click();
    await expect(box.locator('span')).toContainText(
      good ? '갱신 1번, 실패 0번' : '갱신 3번, 실패 2번',
    );
  },
  realtime: async (box, good) => {
    for (let i = 0; i < 3; i++) await button(box, /옮기기/).click();
    await button(box, '소식 하나 보내기').click();
    const heard = box.locator('.num');
    if (good) await expect(heard).toHaveText('들은 횟수 1');
    else await expect(heard).toHaveText(/들은 횟수 [4-9]/);
  },
  forms: async (box, good) => {
    const input = box.getByLabel('이메일');
    await input.pressSequentially('ab');
    await expect(box.getByRole('alert')).toHaveCount(good ? 0 : 1);
    // 고친 예도 칸을 떠나면 알려 줍니다.
    await input.blur();
    await expect(box.getByRole('alert')).toHaveCount(1);
  },
  suspense: async (box, good) => {
    await box.page().waitForTimeout(1000);
    await expect(box.getByText('메뉴 준비됨')).toBeVisible({ visible: good, timeout: 100 });
    await expect(box.getByText('추천 준비됨')).toBeVisible();
  },
  'portal-modal': async (box, good) => {
    await button(box, '안내 열기').click();
    const line = box.page().locator('.notice', { hasText: '둘째 줄' });
    const visible = await line.evaluate((element) => {
      // 잘린 부분은 그 자리에서 눌러도 잡히지 않습니다.
      const { left, bottom } = element.getBoundingClientRect();
      const hit = document.elementFromPoint(left + 20, bottom - 14);
      return hit === element;
    });
    expect(visible).toBe(good);
  },
  accessibility: async (box, good) => {
    await expect(box.getByRole('button', { name: '즐겨찾기' })).toHaveCount(good ? 1 : 0);
  },
  styling: async (box, good) => {
    const colorOf = () =>
      box.getByText('오늘은 저녁').evaluate((element) => getComputedStyle(element).color);
    const light = await colorOf();
    await box.page().getByLabel('화면 밝기').selectOption({ label: '어둡게' });
    const dark = await colorOf();
    if (good) expect(dark).not.toBe(light);
    else expect(dark).toBe(light);
    await box.page().getByLabel('화면 밝기').selectOption({ label: '밝게' });
  },
  'virtual-list': async (box, good) => {
    const count = await box.getByRole('button').count();
    if (good) expect(count).toBeLessThan(40);
    else expect(count).toBe(4000);
    await button(box, /^3번/).click();
    await expect(box.locator('strong')).toHaveText('고른 주문: 3');
  },
  'profiler-compiler': async (box, good) => {
    const count = await rendersBy(box, () => box.getByLabel('메모').fill('가'));
    expect(count).toBe(good ? 0 : 1);
  },
};

for (const [slug, check] of Object.entries(CHECKS)) {
  test(`실수 예제: ${slug}`, async ({ page }) => {
    await loginByApi(page, 'staff');
    for (const [label, good] of [
      ['잘못된 예', false],
      ['고친 예', true],
    ] as const) {
      // 앞 예제가 남긴 타이머나 구독이 다음 확인에 섞이지 않게 새로 엽니다.
      await page.goto(`/learn/${slug}`);
      await page.getByRole('button', { name: '두 예제 실행하기' }).first().click();
      const side = page.getByText(label, { exact: true }).first().locator('..');
      await test.step(label, () => check(side.locator('[class*="stage"]'), good));
    }
  });
}

test('React Compiler는 표시한 컴포넌트의 계산만 건너뛴다', async ({ page }) => {
  await page.goto('/learn/profiler-compiler');
  for (const [name, skips] of [
    ['그대로', false],
    ['React Compiler', true],
  ] as const) {
    const box = page.getByRole('region', { name, exact: true });
    const label = await box.locator('.num').textContent();
    await button(box, /상관없는 숫자/).click();
    if (skips) await expect(box.locator('.num')).toHaveText(label ?? '');
    else await expect(box.locator('.num')).not.toHaveText(label ?? '');
  }
});

test('만료된 토큰으로 보낸 세 요청이 갱신 한 번으로 이어진다', async ({ page }) => {
  await loginByApi(page, 'staff');
  await page.goto('/learn/token-refresh');
  const stage = page.locator('[class*="stage"]').first();
  await button(stage, /토큰을 만료시키고/).click();
  await expect(stage.getByText('정상으로 받았습니다')).toBeVisible();
  await expect(stage.getByRole('listitem').filter({ hasText: '/auth/refresh' })).toHaveCount(1);
  await expect(stage.getByRole('listitem').filter({ hasText: '→ 401' })).toHaveCount(3);
});
