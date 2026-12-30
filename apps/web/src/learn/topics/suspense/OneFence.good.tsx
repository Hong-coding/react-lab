import type { Memo } from '@react-lab/shared';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Suspense } from 'react';
import { api } from '@/shared/api/client';
import { wait } from '../../ui/helpers';

export default function Page() {
  return (
    <>
      <Suspense fallback={<p>메뉴 불러오는 중</p>}>
        <Slow name="메뉴" ms={300} scope="good" />
      </Suspense>
      <Suspense fallback={<p>추천 불러오는 중</p>}>
        <Slow name="추천" ms={2500} scope="good" />
      </Suspense>
    </>
  );
}

function Slow({ name, ms, scope }: { name: string; ms: number; scope: string }) {
  useSuspenseQuery({
    queryKey: ['demo', 'fence', scope, name],
    queryFn: () => wait(ms).then(() => api<Memo[]>('/lab/memos')),
    gcTime: 0, // 예제를 다시 켰을 때 처음부터 보이게 합니다.
  });
  return <p>{name} 준비됨</p>;
}
