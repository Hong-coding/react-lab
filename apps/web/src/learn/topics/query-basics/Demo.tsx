import type { Page, Product } from '@react-lab/shared';
import { queryOptions, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '@/shared/api/client';

const teaQuery = queryOptions({
  queryKey: ['demo', 'tea'],
  queryFn: ({ signal }) =>
    api<Page<Product>>('/products', { query: { category: 'tea', pageSize: 3 }, signal }),
  staleTime: 10_000,
});

export default function Demo() {
  const [boxes, setBoxes] = useState(3);
  return (
    <div className="stack">
      <div className="row">
        <button type="button" className="btn" onClick={() => setBoxes(boxes === 0 ? 3 : 0)}>
          상자 {boxes === 0 ? '모두 켜기' : '모두 끄기'}
        </button>
        <button type="button" className="btn" onClick={() => setBoxes(boxes + 1)}>
          상자 하나 더
        </button>
      </div>
      {Array.from({ length: boxes }, (_, i) => (
        <TeaBox key={i} no={i + 1} />
      ))}
    </div>
  );
}

function TeaBox({ no }: { no: number }) {
  const { data, isPending, isFetching, isStale, error, refetch } = useQuery(teaQuery);
  return (
    <div className="card row">
      <strong>상자 {no}</strong>
      {isPending
        ? '처음 받는 중'
        : error
          ? error.message
          : data.items.map((p) => p.name).join(', ')}
      <span className="soft">
        {isFetching ? '요청 중' : isStale ? '오래됨' : '신선함(10초 동안)'}
      </span>
      <button type="button" className="btn" onClick={() => void refetch()}>
        새로 받기
      </button>
    </div>
  );
}
