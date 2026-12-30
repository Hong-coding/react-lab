import type { Category, Memo } from '@react-lab/shared';
import { useEffect, useState } from 'react';
import { api } from '@/shared/api/client';
import { wait } from '../../ui/helpers';

export default function Page() {
  const [started] = useState(() => performance.now());
  const [categories, setCategories] = useState<Category[]>();
  useEffect(() => {
    void wait(800)
      .then(() => api<Category[]>('/categories'))
      .then(setCategories);
  }, []);
  // 문제: 이 요청이 끝나야 Memos가 그려지고, 그제야 다음 요청이 시작됩니다. 시간이 더해집니다.
  if (!categories) return <p>분류를 받는 중</p>;
  return <Memos started={started} />;
}

function Memos({ started }: { started: number }) {
  const [result, setResult] = useState('');
  useEffect(() => {
    void wait(800)
      .then(() => api<Memo[]>('/lab/memos'))
      .then(() => setResult(`모두 받는 데 ${Math.round(performance.now() - started)}ms`));
  }, [started]);
  return <p>{result || '메모를 받는 중'}</p>;
}
