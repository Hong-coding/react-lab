import type { Page, Product } from '@react-lab/shared';
import { useInfiniteQuery } from '@tanstack/react-query';
import { api } from '@/shared/api/client';
import { useInView } from '@/shared/hooks/useInView';
import { formatWon } from '@/shared/lib/format';
import { wait } from '../../ui/helpers';

export default function Demo() {
  const products = useInfiniteQuery({
    queryKey: ['demo', 'infinite'],
    queryFn: async ({ pageParam, signal }) => {
      await wait(500); // 불러오는 모습이 보이게 합니다.
      return api<Page<Product>>('/products', { query: { page: pageParam, pageSize: 10 }, signal });
    },
    initialPageParam: 1,
    // null을 돌려주면 끝이라는 뜻이고 hasNextPage가 false가 됩니다.
    getNextPageParam: (last) => (last.page < last.totalPages ? last.page + 1 : null),
  });
  const bottom = useInView<HTMLLIElement>(
    () => void products.fetchNextPage(),
    products.hasNextPage && !products.isFetching && !products.isError,
  );
  const items = products.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <div className="stack">
      <span className="num" role="status">
        {products.data?.pages.length ?? 0}묶음, {items.length}개
        {products.isFetching && ' · 불러오는 중'}
      </span>
      {/* 키보드로도 스크롤할 수 있게 초점을 받게 합니다. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <ul tabIndex={0} aria-label="상품" style={{ height: 220, overflow: 'auto', margin: 0 }}>
        {items.map((p) => (
          <li key={p.id} style={{ padding: 6 }}>
            {p.name} {formatWon(p.price)}
          </li>
        ))}
        <li ref={bottom} style={{ listStyle: 'none' }}>
          {products.hasNextPage ? (
            <button type="button" className="btn" onClick={() => void products.fetchNextPage()}>
              더 보기
            </button>
          ) : (
            items.length > 0 && '모두 봤습니다'
          )}
        </li>
      </ul>
    </div>
  );
}
