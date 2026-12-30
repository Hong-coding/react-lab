import type { Memo } from '@react-lab/shared';
import { useQueryErrorResetBoundary, useSuspenseQuery } from '@tanstack/react-query';
import { Suspense, useState } from 'react';
import { api } from '@/shared/api/client';
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary';
import { ErrorView, Loading } from '@/shared/ui/feedback';
import { wait } from '../../ui/helpers';

export default function Demo() {
  const [round, setRound] = useState(0);
  const [fail, setFail] = useState(false);
  const { reset } = useQueryErrorResetBoundary();
  return (
    <div className="stack">
      <div className="row">
        <button type="button" className="btn" onClick={() => setRound(round + 1)}>
          처음부터 불러오기
        </button>
        <label>
          <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} />{' '}
          실패하게 하기
        </label>
      </div>
      <ErrorBoundary
        // 새로 불러올 때는 앞의 오류 화면도 함께 지워야 하므로 key로 새로 만듭니다.
        key={round}
        onReset={reset}
        fallback={(error, retry) => <ErrorView error={error} onRetry={retry} />}
      >
        <Suspense fallback={<Loading label="메모를 기다리는 중" />}>
          <Memos round={round} fail={fail} />
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}

function Memos({ round, fail }: { round: number; fail: boolean }) {
  const { data } = useSuspenseQuery({
    queryKey: ['demo', 'suspense', round],
    queryFn: async () => {
      await wait(1000);
      return api<Memo[]>(fail ? '/lab/nothing' : '/lab/memos');
    },
  });
  // data는 항상 있습니다. 로딩과 오류를 확인하는 코드가 없습니다.
  return <p style={{ margin: 0 }}>메모 {data.length}개를 받았습니다.</p>;
}
