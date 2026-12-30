/**
 * 주소의 next 값은 누구나 바꿀 수 있습니다. 그대로 믿으면 로그인 직후 가짜 사이트로 보내는
 * 링크를 만들 수 있으므로(오픈 리다이렉트), 우리 사이트 안의 경로만 받습니다.
 */
export function safeNext(next: string | null): string {
  if (!next) return '/products';
  try {
    const url = new URL(next, window.location.origin);
    return url.origin === window.location.origin && next.startsWith('/')
      ? url.pathname + url.search
      : '/products';
  } catch {
    return '/products';
  }
}
