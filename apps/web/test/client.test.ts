import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, ApiError, configureApi } from '@/shared/api/client';
import { apiError, fakeServer, json } from './helpers';

afterEach(() => configureApi({ sessionLost: undefined }));

describe('API 클라이언트', () => {
  it('동시에 만료된 요청이 여러 개여도 토큰은 한 번만 갱신한다', async () => {
    let fresh = false;
    const calls = fakeServer(({ url }) => {
      if (url.pathname === '/api/auth/refresh') {
        fresh = true;
        return new Response(null, { status: 204 });
      }
      return fresh ? json(url.pathname) : apiError(401, 'UNAUTHENTICATED');
    });

    await expect(Promise.all([api('/a'), api('/b'), api('/c')])).resolves.toEqual([
      '/api/a',
      '/api/b',
      '/api/c',
    ]);
    expect(calls.filter((c) => c.includes('refresh'))).toHaveLength(1);
  });

  it('갱신도 실패하면 로그인이 끝났다고 알리고 오류를 던진다', async () => {
    const sessionLost = vi.fn();
    configureApi({ sessionLost });
    const calls = fakeServer(() => apiError(401, 'UNAUTHENTICATED'));
    await expect(api('/orders')).rejects.toMatchObject({ status: 401 });
    expect(sessionLost).toHaveBeenCalledOnce();
    // 다시 보내기를 되풀이하지 않습니다.
    expect(calls).toHaveLength(2);
  });

  it('404도 오류로 바꾼다', async () => {
    fakeServer(() => apiError(404, 'NOT_FOUND'));
    await expect(api('/x')).rejects.toBeInstanceOf(ApiError);
  });

  it('빈 조건은 주소에서 뺀다', async () => {
    const calls = fakeServer(() => json([]));
    await api('/products', { query: { q: '', category: 'tea', page: 2, available: false } });
    expect(calls).toEqual(['GET /api/products?category=tea&page=2']);
  });
});
