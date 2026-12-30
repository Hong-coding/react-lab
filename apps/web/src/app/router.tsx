import { createBrowserRouter, type RouteObject } from 'react-router';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { HomePage } from '@/features/home/HomePage';
import { Loading } from '@/shared/ui/feedback';
import { AppLayout } from './AppLayout';
import { NotFoundPage, RouteErrorPage } from './RouteErrorPage';

/**
 * 화면 구조를 한눈에 보는 표입니다. 들여쓰기가 곧 화면이 겹치는 모양입니다.
 * lazy로 적은 화면은 처음 들어갈 때 파일을 내려받습니다. 첫 화면이 가벼워집니다.
 */
export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    // 이 아래 어디서 오류가 나도 이 화면이 대신 나옵니다.
    errorElement: <RouteErrorPage />,
    hydrateFallbackElement: <Loading />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'login',
        lazy: async () => ({
          Component: (await import('@/features/auth/LoginPage')).LoginPage,
        }),
      },
      {
        path: 'products',
        children: [
          {
            index: true,
            lazy: async () => ({
              Component: (await import('@/features/products/ProductListPage')).ProductListPage,
            }),
          },
          {
            // path가 없는 라우트입니다. 주소에는 나타나지 않고 권한 검사만 덧씌웁니다.
            element: <RequireAuth role="admin" />,
            children: [
              {
                path: 'new',
                lazy: async () => ({
                  Component: (await import('@/features/products/ProductFormPage')).ProductNewPage,
                }),
              },
              {
                path: ':productId/edit',
                lazy: async () => ({
                  Component: (await import('@/features/products/ProductFormPage')).ProductEditPage,
                }),
              },
            ],
          },
          {
            // 'new'와 ':productId'가 겹쳐 보이지만, React Router는 더 구체적인 'new'를 먼저 고릅니다.
            path: ':productId',
            lazy: async () => ({
              Component: (await import('@/features/products/ProductDetailPage')).ProductDetailPage,
            }),
          },
        ],
      },
      {
        path: 'cart',
        lazy: async () => ({ Component: (await import('@/features/cart/CartPage')).CartPage }),
      },
      {
        element: <RequireAuth />,
        children: [
          {
            path: 'orders',
            lazy: async () => ({
              Component: (await import('@/features/orders/OrderListPage')).OrderListPage,
            }),
          },
          {
            path: 'orders/:orderId',
            lazy: async () => ({
              Component: (await import('@/features/orders/OrderDetailPage')).OrderDetailPage,
            }),
          },
        ],
      },
      {
        element: <RequireAuth role="admin" />,
        children: [
          {
            path: 'dashboard',
            lazy: async () => ({
              Component: (await import('@/features/dashboard/DashboardPage')).DashboardPage,
            }),
          },
        ],
      },
      {
        path: 'learn',
        lazy: async () => ({ Component: (await import('@/learn/LearnLayout')).LearnLayout }),
        children: [
          {
            index: true,
            lazy: async () => ({
              Component: (await import('@/learn/LearnIndexPage')).LearnIndexPage,
            }),
          },
          {
            path: ':slug',
            lazy: async () => {
              const { TopicPage, topicLoader } = await import('@/learn/TopicPage');
              return { Component: TopicPage, loader: topicLoader };
            },
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export const createAppRouter = () => createBrowserRouter(routes);
