import type { Memo } from '@react-lab/shared';
import { Suspense, use, useActionState, useOptimistic, useState, useTransition } from 'react';
import { api } from '@/shared/api/client';
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary';
import { ErrorView, Loading } from '@/shared/ui/feedback';
import { wait } from '../../ui/helpers';

const loadMemos = () => api<Memo[]>('/lab/memos');

export default function Demo() {
  // Promise를 state에 둡니다. 그릴 때마다 새로 만들면 끝없이 기다리게 됩니다.
  const [memos, setMemos] = useState(loadMemos);
  const reload = () => setMemos(loadMemos());
  return (
    <ErrorBoundary
      onReset={reload}
      fallback={(error, retry) => <ErrorView error={error} onRetry={retry} />}
    >
      <Suspense fallback={<Loading />}>
        <MemoList memos={memos} reload={reload} />
      </Suspense>
    </ErrorBoundary>
  );
}

function MemoList({ memos, reload }: { memos: Promise<Memo[]>; reload: () => void }) {
  const list = use(memos);
  return (
    <div className="stack">
      <ul style={{ margin: 0 }}>
        {list.map((memo) => (
          <MemoRow key={memo.id} memo={memo} reload={reload} />
        ))}
      </ul>
      <AddMemo reload={reload} />
    </div>
  );
}

function MemoRow({ memo, reload }: { memo: Memo; reload: () => void }) {
  const [done, setDone] = useOptimistic(memo.done);
  const [isPending, startTransition] = useTransition();

  const toggle = () =>
    startTransition(async () => {
      setDone(!done);
      await wait(800); // 느린 서버처럼 보이게 합니다. 체크는 이미 바뀌어 있습니다.
      await api(`/lab/memos/${memo.id}`, { method: 'PATCH', body: { done: !done } }).catch(
        () => undefined,
      );
      // await 뒤의 state 변경은 transition으로 다시 감싸야 이전 목록을 남긴 채 새로 받습니다.
      startTransition(reload);
    });

  return (
    <li>
      <label>
        <input type="checkbox" checked={done} onChange={toggle} /> {memo.text}{' '}
        {isPending && <small className="soft">저장하는 중</small>}
      </label>
    </li>
  );
}

function AddMemo({ reload }: { reload: () => void }) {
  const [state, submit, isPending] = useActionState(
    async (_previous: { error: string; text: string }, form: FormData) => {
      const text = String(form.get('text'));
      try {
        await api('/lab/memos', { method: 'POST', body: { text } });
        reload();
        return { error: '', text: '' };
      } catch (error) {
        return { error: error instanceof Error ? error.message : '', text };
      }
    },
    { error: '', text: '' },
  );
  return (
    <form action={submit} className="row">
      <input
        className="input"
        style={{ width: 240 }}
        name="text"
        aria-label="새 메모"
        defaultValue={state.text}
      />
      <button type="submit" className="btn" disabled={isPending}>
        {isPending ? '추가하는 중' : '추가'}
      </button>
      {state.error && <span role="alert">{state.error}</span>}
    </form>
  );
}
