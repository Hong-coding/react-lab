import type {
  CursorPage,
  OrderCreateInput,
  OrderDetail,
  OrderStatus,
  OrderSummary,
} from '@react-lab/shared';
import {
  infiniteQueryOptions,
  queryOptions,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { api } from '@/shared/api/client';

export const orderKeys = {
  all: ['orders'] as const,
  lists: ['orders', 'list'] as const,
};

/** 무한 스크롤: 쪽들을 배열로 쌓아 둡니다. 다음 쪽의 시작점은 서버가 준 nextCursor입니다. */
export const orderListQuery = (status: OrderStatus | undefined) =>
  infiniteQueryOptions({
    queryKey: [...orderKeys.lists, { status }],
    queryFn: ({ pageParam, signal }) =>
      api<CursorPage<OrderSummary>>('/orders', { query: { status, cursor: pageParam }, signal }),
    initialPageParam: null as number | null,
    getNextPageParam: (last) => last.nextCursor,
  });

export const orderQuery = (id: number) =>
  queryOptions({
    queryKey: [...orderKeys.all, 'detail', id],
    queryFn: ({ signal }) => api<OrderDetail>(`/orders/${id}`, { signal }),
  });

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: OrderCreateInput) =>
      api<OrderDetail>('/orders', { method: 'POST', body: input }),
    onSuccess: (order) => {
      queryClient.setQueryData(orderQuery(order.id).queryKey, order);
      void queryClient.invalidateQueries({ queryKey: orderKeys.lists });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useChangeStatus(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: OrderStatus) =>
      api<OrderDetail>(`/orders/${id}/status`, { method: 'PATCH', body: { status } }),
    onSuccess: (order) => {
      queryClient.setQueryData(orderQuery(id).queryKey, order);
      void queryClient.invalidateQueries({ queryKey: orderKeys.lists });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    // 다른 사람이 먼저 바꿨다면(409) 지금 화면이 옛 상태라는 뜻이므로 새로 받습니다.
    onError: () => queryClient.invalidateQueries({ queryKey: orderQuery(id).queryKey }),
  });
}
