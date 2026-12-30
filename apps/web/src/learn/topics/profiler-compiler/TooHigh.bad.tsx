import { useState } from 'react';
import { RenderBadge } from '@/devtools/RenderBadge';
import { burn } from '../../ui/helpers';

export default function Page() {
  // 문제: 입력칸에서만 쓰는 글자를 맨 위에 두었습니다. 한 글자마다 무거운 Report까지 그립니다.
  const [memo, setMemo] = useState('');
  return (
    <div className="stack">
      <input
        className="input"
        aria-label="메모"
        value={memo}
        onChange={(e) => setMemo(e.target.value)}
      />
      <Report />
    </div>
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
