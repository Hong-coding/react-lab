import type { Memo } from '@react-lab/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/client';
import { memosQuery } from './memosQuery';

export default function Demo() {
  return (
    <div className="stack">
      <Count />
      <List />
      <Add />
    </div>
  );
}

/** 두 컴포넌트가 같은 이름표를 쓰므로 요청은 한 번만 나가고 값도 항상 같습니다. */
function Count() {
  const { data } = useQuery(memosQuery);
  return <strong>메모 {data?.length ?? '…'}개</strong>;
}

function List() {
  const { data, isPending, error } = useQuery(memosQuery);
  if (isPending) return <p>불러오는 중</p>;
  if (error) return <p role="alert">{error.message}</p>;
  return (
    <ul style={{ margin: 0 }}>
      {data.slice(-5).map((m) => (
        <li key={m.id}>{m.text}</li>
      ))}
    </ul>
  );
}

function Add() {
  const queryClient = useQueryClient();
  const add = useMutation({
    mutationFn: () =>
      api<Memo>('/lab/memos', { method: 'POST', body: { text: `${now()}에 남긴 메모` } }),
    // 어디가 이 값을 보고 있는지 몰라도 됩니다. "오래됐다"고만 알립니다.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: memosQuery.queryKey }),
  });
  return (
    <button
      type="button"
      className="btn"
      style={{ justifySelf: 'start' }}
      disabled={add.isPending}
      onClick={() => add.mutate()}
    >
      메모 추가
    </button>
  );
}

const now = () => new Date().toLocaleTimeString('ko-KR');
