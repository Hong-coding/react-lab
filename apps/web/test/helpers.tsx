import type { Product } from '@react-lab/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router';
import { vi } from 'vitest';

type Handler = (request: {
  method: string;
  url: URL;
  body: unknown;
}) => Response | Promise<Response>;

/**
 * 네트워크만 가짜로 바꿉니다. useQuery나 우리 훅은 진짜를 쓰므로 "연결"까지 함께 확인됩니다.
 * 돌려주는 배열에는 어떤 요청이 갔는지 차례로 쌓입니다.
 */
export function fakeServer(handler: Handler): string[] {
  const calls: string[] = [];
  vi.stubGlobal('fetch', async (input: string, init: RequestInit = {}) => {
    const url = new URL(input, 'http://localhost');
    const method = init.method ?? 'GET';
    calls.push(`${method} ${url.pathname}${decodeURIComponent(url.search)}`);
    const body: unknown = typeof init.body === 'string' ? JSON.parse(init.body) : undefined;
    const response = await handler({ method, url, body });
    // 진짜 fetch처럼, 기다리는 사이 취소됐으면 결과 대신 오류를 던집니다.
    init.signal?.throwIfAborted();
    return response;
  });
  return calls;
}

export const json = (body: unknown, status = 200) => Response.json(body, { status });
export const apiError = (status: number, code = 'INTERNAL') =>
  json({ error: { code, message: '일부러 낸 오류' } }, status);

export function renderAt(routes: RouteObject[], path: string) {
  // 재시도를 끄지 않으면 실패를 확인하는 테스트가 몇 초씩 기다립니다.
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { router, queryClient };
}

export const product = (id: number, name: string, extra: Partial<Product> = {}): Product => ({
  id,
  name,
  categoryId: 1,
  categorySlug: 'coffee',
  categoryName: '커피',
  price: 4000,
  description: '',
  imageUrl: null,
  soldOut: false,
  liked: false,
  version: 1,
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...extra,
});
