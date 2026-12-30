import type { Memo } from '@react-lab/shared';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Suspense } from 'react';
import { api } from '@/shared/api/client';
import { wait } from '../../ui/helpers';

export default function Page() {
  return (
    // 문제: 하나로 묶어, 0.3초면 나올 메뉴가 2.5초짜리 추천을 기다립니다.
    <Suspense fallback={<p>불러오는 중</p>}>
      <Slow name="메뉴" ms={300} scope="bad" />
      <Slow name="추천" ms={2500} scope="bad" />
    </Suspense>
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
