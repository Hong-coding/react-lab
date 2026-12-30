import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { safeNext } from '@/features/auth/safeNext';
import { fakeServer, json, renderAt } from './helpers';

const routes = [
  { path: '/login', element: <p>로그인 화면</p> },
  { element: <RequireAuth />, children: [{ path: '/orders', element: <p>주문 화면</p> }] },
  {
    element: <RequireAuth role="admin" />,
    children: [{ path: '/dashboard', element: <p>매출 화면</p> }],
  },
];
const user = (role: string) => ({ id: 1, email: 'a@b.test', name: '사람', role });

describe('보호된 화면', () => {
  it('로그인하지 않았으면 돌아올 주소와 함께 로그인으로 보낸다', async () => {
    fakeServer(() => json(null));
    const { router } = renderAt(routes, '/orders?status=making');
    await screen.findByText('로그인 화면');
    const next = new URLSearchParams(router.state.location.search).get('next');
    expect(next).toBe('/orders?status=making');
  });

  it('직원에게 관리자 화면을 보여 주지 않는다', async () => {
    const calls = fakeServer(() => json(user('staff')));
    renderAt(routes, '/dashboard');
    await waitFor(() => expect(calls).toHaveLength(1));
    expect(await screen.findByText(/관리자/)).toBeInTheDocument();
    expect(screen.queryByText('매출 화면')).not.toBeInTheDocument();
  });

  it('권한이 있으면 들여보낸다', async () => {
    fakeServer(() => json(user('admin')));
    renderAt(routes, '/dashboard');
    expect(await screen.findByText('매출 화면')).toBeInTheDocument();
  });
});

describe('로그인 뒤 돌아갈 주소', () => {
  it.each([
    ['/orders?status=making', '/orders?status=making'],
    [null, '/products'],
    ['https://evil.example/', '/products'],
    ['//evil.example/', '/products'],
    ['/\\evil.example', '/products'],
    ['javascript:alert(1)', '/products'],
  ])('%s → %s', (input, expected) => expect(safeNext(input)).toBe(expected));
});
