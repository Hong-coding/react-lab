import type { Page, Product } from '@react-lab/shared';
import { useEffect, useState } from 'react';
import { api } from '@/shared/api/client';

export default function Products() {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Product[]>([]);

  useEffect(() => {
    // 문제: 받은 것을 무조건 뒤에 붙입니다. effect가 다시 실행되거나 요청이 겹치면 같은 묶음이 두 번 붙습니다.
    // 개발 모드의 StrictMode가 이 약점을 처음부터 드러내 줍니다.
    void api<Page<Product>>('/products', { query: { page, pageSize: 3 } }).then((r) =>
      setItems((before) => [...before, ...r.items]),
    );
  }, [page]);

  return (
    <div className="stack">
      <ul>
        {items.map((p, i) => (
          <li key={i}>{p.name}</li>
        ))}
      </ul>
      <button type="button" className="btn" onClick={() => setPage(page + 1)}>
        더 보기
      </button>
    </div>
  );
}
