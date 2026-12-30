import type {
  Category,
  Page,
  Product,
  ProductInput,
  ProductListQuery,
  ProductUpdateInput,
} from '@react-lab/shared';
import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQueryClient,
  type QueryKey,
} from '@tanstack/react-query';
import { api } from '@/shared/api/client';
import { showToast } from '@/shared/ui/toast';

/**
 * 쿼리 키는 캐시의 이름표입니다. 앞에서부터 겹치면 한꺼번에 무효화할 수 있어
 * ['products'] → ['products','list'] → ['products','list',조건] 처럼 넓은 것에서 좁은 것으로 짓습니다.
 */
export const productKeys = {
  all: ['products'] as const,
  lists: ['products', 'list'] as const,
  details: ['products', 'detail'] as const,
};

export const categoriesQuery = queryOptions({
  queryKey: ['categories'],
  queryFn: ({ signal }) => api<Category[]>('/categories', { signal }),
  // 분류는 거의 바뀌지 않으므로 앱을 켜 둔 동안 다시 묻지 않습니다.
  staleTime: Infinity,
});

export const productListQuery = (filters: ProductListQuery) =>
  queryOptions({
    queryKey: [...productKeys.lists, filters],
    // signal을 넘기면 조건이 바뀌었을 때 앞선 요청이 취소됩니다.
    queryFn: ({ signal }) => api<Page<Product>>('/products', { query: filters, signal }),
    // 다음 쪽을 받는 동안 이전 목록을 남겨 둡니다. 화면이 비었다 차는 깜빡임이 없어집니다.
    placeholderData: keepPreviousData,
  });

export const productQuery = (id: number) =>
  queryOptions({
    queryKey: [...productKeys.details, id],
    queryFn: ({ signal }) => api<Product>(`/products/${id}`, { signal }),
  });

export function useSaveProduct(existing?: Product) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ProductInput) =>
      existing
        ? api<Product>(`/products/${existing.id}`, {
            method: 'PUT',
            body: { ...input, version: existing.version } satisfies ProductUpdateInput,
          })
        : api<Product>('/products', { method: 'POST', body: input }),
    onSuccess: (saved) => {
      // 응답에 최신 값이 있으니 상세는 바로 채우고, 목록은 순서가 바뀔 수 있어 다시 받습니다.
      queryClient.setQueryData(productQuery(saved.id).queryKey, saved);
      return queryClient.invalidateQueries({ queryKey: productKeys.lists });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api<void>(`/products/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.lists }),
  });
}

export function useUploadImage() {
  return useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.set('image', file);
      return api<{ url: string }>('/uploads/images', { method: 'POST', body: form });
    },
  });
}

const LIKE_KEY = ['products', 'like'];

/**
 * 낙관적 업데이트: 서버 응답을 기다리지 않고 하트를 먼저 바꿉니다.
 * 실패하면 저장해 둔 이전 값으로 되돌립니다. 학습 도구에서 오류를 100%로 켜고 눌러 보세요.
 */
export function useToggleLike() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: LIKE_KEY,
    mutationFn: (product: Product) =>
      api<Product>(`/products/${product.id}/like`, { method: product.liked ? 'DELETE' : 'PUT' }),
    onMutate: async (product) => {
      // 진행 중이던 조회가 늦게 도착해 방금 바꾼 하트를 덮어쓰지 못하게 멈춥니다.
      await queryClient.cancelQueries({ queryKey: productKeys.all });
      const before: [QueryKey, unknown][] = [
        ...queryClient.getQueriesData({ queryKey: productKeys.lists }),
        ...queryClient.getQueriesData({ queryKey: productKeys.details }),
      ];
      const flip = (p: Product) => (p.id === product.id ? { ...p, liked: !product.liked } : p);
      queryClient.setQueriesData<Page<Product>>(
        { queryKey: productKeys.lists },
        (page) => page && { ...page, items: page.items.map(flip) },
      );
      queryClient.setQueriesData<Product>(
        { queryKey: productKeys.details },
        (detail) => detail && flip(detail),
      );
      return { before };
    },
    onError: (error, _product, context) => {
      for (const [key, data] of context?.before ?? []) queryClient.setQueryData(key, data);
      showToast(`즐겨찾기를 되돌렸습니다. ${error.message}`, 'error');
    },
    onSettled: () => {
      // 연달아 누른 하트가 남아 있으면 마지막 것이 끝날 때 한 번만 맞춥니다.
      if (queryClient.isMutating({ mutationKey: LIKE_KEY }) === 1) {
        return queryClient.invalidateQueries({ queryKey: productKeys.all });
      }
    },
  });
}
