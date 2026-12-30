import type { Memo } from '@react-lab/shared';
import { useEffect, useState } from 'react';
import { api } from '@/shared/api/client';

// 문제: 서버의 값을 컴포넌트마다 따로 복사해 둡니다. 요청도 두 번, 원본도 두 개입니다.
function useMemos() {
  const [memos, setMemos] = useState<Memo[]>([]);
  useEffect(() => {
    void api<Memo[]>('/lab/memos').then(setMemos);
  }, []);
  return [memos, setMemos] as const;
}

export default function Memos() {
  return (
    <div className="stack">
      <Count />
      <AddAndList />
    </div>
  );
}

function Count() {
  const [memos] = useMemos();
  return <strong>메모 {memos.length}개</strong>;
}

function AddAndList() {
  const [memos, setMemos] = useMemos();
  const add = async () => {
    const memo = await api<Memo>('/lab/memos', { method: 'POST', body: { text: '새 메모' } });
    setMemos([...memos, memo]);
  };
  return (
    <div className="row">
      <button type="button" className="btn" onClick={() => void add()}>
        추가
      </button>
      목록은 {memos.length}개
    </div>
  );
}
