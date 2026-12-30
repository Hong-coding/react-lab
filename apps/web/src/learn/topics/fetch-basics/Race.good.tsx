import type { Page, Product } from '@react-lab/shared';
import { useEffect, useState } from 'react';
import { api } from '@/shared/api/client';
import { wait } from '../../ui/helpers';

async function load(category: string) {
  await wait(category === 'coffee' ? 2000 : 300); // 커피만 느린 서버라고 합시다.
  const page = await api<Page<Product>>('/products', { query: { category, pageSize: 3 } });
  return page.items.map((p) => p.name).join(', ');
}

export default function Menu() {
  const [category, setCategory] = useState('tea');
  const [names, setNames] = useState('');

  useEffect(() => {
    let ignore = false;
    void load(category).then((text) => {
      if (!ignore) setNames(text);
    });
    // 다음 분류로 넘어갔으면 늦게 온 결과를 버립니다. fetch라면 abort까지 하면 더 좋습니다.
    return () => {
      ignore = true;
    };
  }, [category]);

  return (
    <div className="stack">
      <div className="row">
        <button type="button" className="btn" onClick={() => setCategory('coffee')}>
          커피(느림)
        </button>
        <button type="button" className="btn" onClick={() => setCategory('tea')}>
          차(빠름)
        </button>
      </div>
      <strong>고른 것: {category === 'tea' ? '차' : '커피'}</strong>
      <span>{names}</span>
    </div>
  );
}
