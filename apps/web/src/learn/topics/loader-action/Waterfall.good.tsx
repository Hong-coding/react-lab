import type { Category, Memo } from '@react-lab/shared';
import { useLoaderData } from 'react-router';
import { api } from '@/shared/api/client';
import { wait } from '../../ui/helpers';
import { RouterSandbox } from '../../ui/RouterSandbox';

async function loader() {
  const started = performance.now();
  // 서로 기다릴 이유가 없는 요청은 함께 시작합니다. 가장 느린 하나만큼만 걸립니다.
  await Promise.all([
    wait(800).then(() => api<Category[]>('/categories')),
    wait(800).then(() => api<Memo[]>('/lab/memos')),
  ]);
  return Math.round(performance.now() - started);
}

export default function Page() {
  return (
    <RouterSandbox
      routes={[
        { path: '/', loader, element: <Result />, hydrateFallbackElement: <p>함께 받는 중</p> },
      ]}
    />
  );
}

function Result() {
  return <p>모두 받는 데 {useLoaderData<typeof loader>()}ms</p>;
}
