import { lazy, Suspense, useState } from 'react';
import { wait } from '../../ui/helpers';

export default function Page() {
  const [count, setCount] = useState(0);
  // 문제: 그릴 때마다 새 lazy 컴포넌트가 만들어집니다. 숫자만 바꿔도 처음부터 다시 로딩합니다.
  // (어긴 규칙: static-components)
  const Memo = lazy(() => wait(700).then(() => import('./MemoBox')));
  return (
    <div className="stack">
      <button type="button" className="btn" onClick={() => setCount(count + 1)}>
        숫자 {count}
      </button>
      <Suspense fallback={<p>불러오는 중</p>}>
        <Memo />
      </Suspense>
    </div>
  );
}
