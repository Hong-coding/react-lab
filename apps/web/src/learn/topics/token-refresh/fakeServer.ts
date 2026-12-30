import { wait } from '../../ui/helpers';

/** 진짜 로그인이 풀리지 않도록, 갱신 토큰이 회전하는 서버를 작게 흉내 냈습니다. */
export function createFakeServer() {
  let refreshToken = 1;
  let calls = 0;
  return {
    current: () => refreshToken,
    calls: () => calls,
    async refresh(token: number) {
      calls += 1;
      await wait(200);
      if (token !== refreshToken) throw new Error('이미 바뀐 토큰');
      refreshToken += 1;
    },
  };
}
