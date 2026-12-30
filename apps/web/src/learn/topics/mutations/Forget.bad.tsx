import type { Memo } from '@react-lab/shared';
import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from '@/shared/api/client';

export default function Memos() {
  const { data = [] } = useQuery({
    queryKey: ['demo', 'memos-bad'],
    queryFn: () => api<Memo[]>('/lab/memos'),
  });
  const add = useMutation({
    mutationFn: () => api<Memo>('/lab/memos', { method: 'POST', body: { text: '우유 주문하기' } }),
    // 문제: 저장만 하고 알리지 않았습니다. 새로고침하기 전까지 목록은 옛 모습입니다.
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
