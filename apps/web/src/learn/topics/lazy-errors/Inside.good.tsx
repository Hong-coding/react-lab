import { lazy, Suspense, useState } from 'react';
import { wait } from '../../ui/helpers';

// 파일 바깥쪽에서 한 번만 만듭니다.
const Memo = lazy(() => wait(700).then(() => import('./MemoBox')));

export default function Page() {
  const [count, setCount] = useState(0);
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
