import type { Memo } from '@react-lab/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/client';

export default function Memos() {
  const queryClient = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ['demo', 'memos-good'],
    queryFn: () => api<Memo[]>('/lab/memos'),
  });
  const add = useMutation({
    mutationFn: () => api<Memo>('/lab/memos', { method: 'POST', body: { text: '우유 주문하기' } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['demo', 'memos-good'] }),
  });
  return (
    <div className="row">
      <button type="button" className="btn" onClick={() => add.mutate()}>
        추가
      </button>
      <span>
        {add.isSuccess && '저장됨 · '}마지막 메모 번호 {data.at(-1)?.id ?? '없음'}
      </span>
    </div>
  );
}
