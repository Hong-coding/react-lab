import type { Page, Product } from '@react-lab/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '@/shared/api/client';

export default function Menu() {
  const [category, setCategory] = useState('coffee');
  const { data } = useQuery({
    // 문제: category를 쓰는데 이름표에 없습니다. 분류를 바꿔도 같은 값이라고 여겨 다시 받지 않습니다.
    queryKey: ['demo', 'menu-bad'],
    queryFn: () => api<Page<Product>>('/products', { query: { category, pageSize: 3 } }),
  });
  return (
    <div className="stack">
      <div className="row">
        <button type="button" className="btn" onClick={() => setCategory('coffee')}>
          커피
        </button>
        <button type="button" className="btn" onClick={() => setCategory('bakery')}>
          빵
        </button>
        <strong>고른 것: {category === 'coffee' ? '커피' : '빵'}</strong>
      </div>
      <span>{data?.items.map((p) => p.name).join(', ') ?? '불러오는 중'}</span>
    </div>
  );
}
