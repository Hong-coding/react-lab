import { expect, type Page } from '@playwright/test';
import accounts from '../apps/api/src/main/resources/seed-accounts.json' with { type: 'json' };

function accountOf(role: 'admin' | 'staff') {
  const account = accounts.find((a) => a.role === role.toUpperCase());
  if (!account) throw new Error(`시드 계정이 없습니다: ${role}`);
  return account;
}

/** 로그인 화면이 관심사가 아닌 테스트는 API로 바로 로그인해 시간을 아낍니다. 쿠키는 page와 함께 씁니다. */
export async function loginByApi(page: Page, role: 'admin' | 'staff') {
  const { email, password } = accountOf(role);
  const response = await page.request.post('/api/auth/login', { data: { email, password } });
  expect(response.ok()).toBe(true);
}

export async function login(page: Page, role: 'admin' | 'staff') {
  const account = accountOf(role);
  // 이미 로그인 화면으로 보내졌다면 돌아갈 주소(next)를 잃지 않게 그대로 씁니다.
  if (!page.url().includes('/login')) await page.goto('/login');
  await page.getByLabel('이메일').fill(account.email);
  await page.getByLabel('비밀번호').fill(account.password);
  await page.getByRole('button', { name: '로그인' }).click();
  await expect(page).not.toHaveURL(/\/login/);
}

/** 휴대전화 폭에서 화면 전체가 옆으로 밀리면 안 됩니다. 표와 코드는 자기 상자 안에서만 움직입니다. */
export async function expectNoSideScroll(page: Page) {
  await page.setViewportSize({ width: 375, height: 812 });
  const extra = await page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth - root.clientWidth;
  });
  expect(extra, '가로로 넘친 폭').toBe(0);
}

/** 콘솔 오류와 잡히지 않은 예외를 모읍니다. 화면이 멀쩡해 보여도 숨은 문제가 여기에 드러납니다. */
export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(`예외: ${error.message}`));
  return errors;
}
