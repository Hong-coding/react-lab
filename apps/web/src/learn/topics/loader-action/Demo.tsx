import type { Memo } from '@react-lab/shared';
import { useFetcher, useLoaderData, type ActionFunctionArgs, type RouteObject } from 'react-router';
import { api } from '@/shared/api/client';
import { RouterSandbox } from '../../ui/RouterSandbox';

const loader = () => api<Memo[]>('/lab/memos');

async function action({ request }: ActionFunctionArgs) {
  const form = await request.formData();
  try {
    await api('/lab/memos', { method: 'POST', body: { text: form.get('text') } });
    return { error: '' };
  } catch (error) {
    return { error: error instanceof Error ? error.message : '저장하지 못했습니다.' };
  }
}

const routes: RouteObject[] = [
  {
    path: '/',
    loader,
    action,
    element: <Memos />,
    hydrateFallbackElement: <p>불러오는 중</p>,
    errorElement: <p role="alert">메모를 불러오지 못했습니다.</p>,
  },
];

export default function Demo() {
  return <RouterSandbox routes={routes} />;
}

function Memos() {
  // 이 줄이 실행될 때는 데이터가 이미 있습니다. 로딩을 확인할 필요가 없습니다.
  const memos = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  return (
    <div className="stack">
      <ul style={{ margin: 0 }}>
        {memos.slice(-4).map((m) => (
          <li key={m.id}>{m.text}</li>
        ))}
      </ul>
      {/* 저장이 끝나면 라우터가 loader를 다시 실행해 목록이 저절로 새로워집니다. */}
      <fetcher.Form method="post" className="row">
        <input className="input" style={{ width: 220 }} name="text" aria-label="새 메모" />
        <button type="submit" className="btn" disabled={fetcher.state !== 'idle'}>
          {fetcher.state === 'idle' ? '추가' : '추가하는 중'}
        </button>
        {fetcher.data?.error && <span role="alert">{fetcher.data.error}</span>}
      </fetcher.Form>
    </div>
  );
}
