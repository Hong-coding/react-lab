import type { Memo } from '@react-lab/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '@/shared/api/client';
import { wait } from '../../ui/helpers';
import { memosQuery } from '../server-state/memosQuery';

/** 느린 서버처럼 1초를 기다린 뒤 저장합니다. fail이면 없는 번호를 불러 진짜 404를 받습니다. */
async function saveDone(memo: Memo, fail: boolean) {
  await wait(1000);
  return api<Memo>(`/lab/memos/${fail ? 999_999_999 : memo.id}`, {
    method: 'PATCH',
    body: { done: !memo.done },
  });
}

export default function Demo() {
  const [fail, setFail] = useState(false);
  const { data = [] } = useQuery(memosQuery);
  const simple = useSimpleToggle(fail);
  const optimistic = useOptimisticToggle(fail);

  return (
    <div className="stack">
      <label>
        <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} /> 저장을
        실패하게 하기
      </label>
      {data.slice(-3).map((memo) => (
        <div key={memo.id} className="row">
          <span style={{ minWidth: 180 }}>
            {memo.done ? '✓' : '○'} {memo.text}
          </span>
          <button
            type="button"
            className="btn"
            disabled={simple.isPending}
            onClick={() => simple.mutate(memo)}
          >
            기다렸다 바꾸기
          </button>
          <button type="button" className="btn" onClick={() => optimistic.mutate(memo)}>
            먼저 바꾸기
          </button>
        </div>
      ))}
      {(simple.error ?? optimistic.error) && <p role="alert">저장하지 못했습니다.</p>}
    </div>
  );
}

function useSimpleToggle(fail: boolean) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (memo: Memo) => saveDone(memo, fail),
    // Promise를 돌려주면 새 목록을 받을 때까지 isPending이 유지됩니다.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: memosQuery.queryKey }),
  });
}

function useOptimisticToggle(fail: boolean) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (memo: Memo) => saveDone(memo, fail),
    onMutate: async (memo) => {
      await queryClient.cancelQueries({ queryKey: memosQuery.queryKey });
      const before = queryClient.getQueryData(memosQuery.queryKey);
      queryClient.setQueryData(memosQuery.queryKey, (list) =>
        list?.map((m) => (m.id === memo.id ? { ...m, done: !memo.done } : m)),
      );
      // 여기서 돌려준 값을 onError가 받습니다.
      return { before };
    },
    onError: (_error, _memo, context) =>
      queryClient.setQueryData(memosQuery.queryKey, context?.before),
    onSettled: () => queryClient.invalidateQueries({ queryKey: memosQuery.queryKey }),
  });
}
