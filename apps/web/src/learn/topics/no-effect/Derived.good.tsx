import { useState } from 'react';
import { RenderBadge } from '@/devtools/RenderBadge';

const MENU = ['아메리카노', '카페라떼', '바닐라 라떼', '레몬에이드'];

export default function Search() {
  const [text, setText] = useState('');
  // text만 있으면 언제든 구할 수 있습니다. 그리는 중에 계산하면 한 번에 끝납니다.
  const found = MENU.filter((m) => m.includes(text));

  return (
    <div className="stack">
      <input
        className="input"
        aria-label="메뉴 찾기"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <span>{found.join(', ')}</span>
      <RenderBadge name="Search" watch={{ text }} />
    </div>
  );
}
