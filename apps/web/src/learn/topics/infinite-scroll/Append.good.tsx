import type { Page, Product } from '@react-lab/shared';
import { useInfiniteQuery } from '@tanstack/react-query';
import { api } from '@/shared/api/client';

export default function Products() {
  // 묶음마다 쪽 번호와 함께 보관하므로 같은 묶음이 두 번 들어갈 수 없습니다.
  const { data, fetchNextPage, isFetching } = useInfiniteQuery({
    queryKey: ['demo', 'append'],
    queryFn: ({ pageParam }) =>
      api<Page<Product>>('/products', { query: { page: pageParam, pageSize: 3 } }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page < last.totalPages ? last.page + 1 : null),
  });
  return (
    <div className="stack">
      <ul>{data?.pages.flatMap((page) => page.items.map((p) => <li key={p.id}>{p.name}</li>))}</ul>
      <button
        type="button"
        className="btn"
        disabled={isFetching}
        onClick={() => void fetchNextPage()}
      >
        더 보기
      </button>
    </div>
  );
}
