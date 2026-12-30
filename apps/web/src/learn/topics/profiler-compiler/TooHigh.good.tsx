import { useState } from 'react';
import { RenderBadge } from '@/devtools/RenderBadge';
import { burn } from '../../ui/helpers';

export default function Page() {
  return (
    <div className="stack">
      <MemoInput />
      <Report />
    </div>
  );
}

// 글자가 바뀌면 이 작은 컴포넌트만 다시 그려집니다.
function MemoInput() {
  const [memo, setMemo] = useState('');
  return (
    <input
      className="input"
      aria-label="메모"
      value={memo}
      onChange={(e) => setMemo(e.target.value)}
    />
  );
}

function Report() {
  burn(60);
  return (
    <p>
      무거운 보고서 <RenderBadge name="Report" />
    </p>
  );
}
