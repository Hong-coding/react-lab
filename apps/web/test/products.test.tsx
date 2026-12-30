import type { User } from '@react-lab/shared';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ProductListPage } from '@/features/products/ProductListPage';
import { apiError, fakeServer, json, product, renderAt } from './helpers';

const routes = [{ path: '/products', element: <ProductListPage /> }];
const ALL = [product(1, '아메리카노'), product(2, '카페라떼')];
const staff: User = { id: 1, email: 'a@b.test', name: '직원', role: 'staff' };

function shop(options: { user?: User; like?: () => Response | Promise<Response> } = {}) {
  return fakeServer(({ url, method }) => {
    if (url.pathname === '/api/auth/me') return json(options.user ?? null);
    if (url.pathname === '/api/categories') return json([{ id: 1, slug: 'coffee', name: '커피' }]);
    if (url.pathname.endsWith('/like') && options.like) return options.like();
    if (method !== 'GET') return apiError(500);
    const q = url.searchParams.get('q') ?? '';
    const items = ALL.filter((p) => p.name.includes(q));
    return json({ items, page: 1, pageSize: 12, total: items.length, totalPages: 1 });
  });
}

describe('상품 목록', () => {
  it('글자마다가 아니라 다 친 뒤 한 번만 검색하고, 검색어를 주소에 남긴다', async () => {
    const calls = shop();
    const user = userEvent.setup();
    const { router } = renderAt(routes, '/products');
    await screen.findByText('아메리카노');

    await user.type(screen.getByLabelText('상품 이름 검색'), '라떼');
    await waitFor(() => expect(screen.queryByText('아메리카노')).not.toBeInTheDocument());

    expect(screen.getByText('카페라떼')).toBeInTheDocument();
    expect(calls.filter((c) => c.includes('q='))).toHaveLength(1);
    expect(new URLSearchParams(router.state.location.search).get('q')).toBe('라떼');
  });

  it('주소에 조건이 있으면 그대로 시작한다', async () => {
    shop();
    renderAt(routes, '/products?q=라떼&page=엉뚱한값');
    expect(await screen.findByText('카페라떼')).toBeInTheDocument();
    expect(screen.queryByText('아메리카노')).not.toBeInTheDocument();
    expect(screen.getByLabelText('상품 이름 검색')).toHaveValue('라떼');
  });

  it('로그인하지 않으면 즐겨찾기 버튼이 없다', async () => {
    shop();
    renderAt(routes, '/products');
    await screen.findByText('아메리카노');
    expect(screen.queryByRole('button', { name: /즐겨찾기/ })).not.toBeInTheDocument();
  });

  it('하트는 응답 전에 켜지고, 실패하면 되돌아온다', async () => {
    let answer: (response: Response) => void = () => {};
    shop({ user: staff, like: () => new Promise<Response>((resolve) => (answer = resolve)) });
    const user = userEvent.setup();
    renderAt(routes, '/products');
    const heart = await screen.findByRole('button', { name: '아메리카노 즐겨찾기' });

    await user.click(heart);
    // 아직 서버는 답하지 않았습니다.
    await waitFor(() => expect(heart).toHaveAttribute('aria-pressed', 'true'));

    answer(apiError(500));
    await waitFor(() => expect(heart).toHaveAttribute('aria-pressed', 'false'));
  });
});
