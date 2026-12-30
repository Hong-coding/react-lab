import type { Memo } from '@react-lab/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/client';
import { memosQuery } from './memosQuery';

export default function Memos() {
  return (
    <div className="stack">
      <Count />
      <AddAndList />
    </div>
  );
}

function Count() {
  const { data = [] } = useQuery(memosQuery);
  return <strong>메모 {data.length}개</strong>;
}

function AddAndList() {
  const queryClient = useQueryClient();
  const { data = [] } = useQuery(memosQuery);
  const add = useMutation({
    mutationFn: () => api<Memo>('/lab/memos', { method: 'POST', body: { text: '새 메모' } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: memosQuery.queryKey }),
  });
  return (
    <div className="row">
      <button type="button" className="btn" onClick={() => add.mutate()}>
        추가
      </button>
      목록은 {data.length}개
    </div>
  );
}
