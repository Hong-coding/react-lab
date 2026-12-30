import { AppError } from './errors';

const WINDOW_MS = 60_000;
const MAX_FAILURES = 5;

/**
 * 1분에 다섯 번 틀리면 잠시 막습니다.
 * 메모리에 두므로 서버를 여러 대로 늘리면 Redis처럼 함께 보는 저장소로 옮겨야 합니다.
 */
export class LoginThrottle {
  private readonly failures = new Map<string, { count: number; resetAt: number }>();

  check(key: string, now = Date.now()): void {
    const entry = this.failures.get(key);
    if (entry && entry.resetAt > now && entry.count >= MAX_FAILURES) {
      throw new AppError(
        429,
        'TOO_MANY_REQUESTS',
        '로그인을 여러 번 실패했습니다. 1분 뒤에 다시 시도해 주세요.',
      );
    }
  }

  fail(key: string, now = Date.now()): void {
    // 지난 기록을 치우지 않으면 아무 이메일이나 넣는 요청만으로 메모리가 계속 늘어납니다.
    for (const [k, v] of this.failures) if (v.resetAt <= now) this.failures.delete(k);
    const entry = this.failures.get(key);
    if (entry) entry.count += 1;
    else this.failures.set(key, { count: 1, resetAt: now + WINDOW_MS });
  }

  success(key: string): void {
    this.failures.delete(key);
  }
}
