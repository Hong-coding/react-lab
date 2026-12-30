import { useEffect, useState } from 'react';
import { RenderBadge } from '@/devtools/RenderBadge';

const MENU = ['아메리카노', '카페라떼', '바닐라 라떼', '레몬에이드'];

export default function Search() {
  const [text, setText] = useState('');
  const [found, setFound] = useState(MENU);

  // 문제: 옛 결과로 한 번 그린 뒤, effect가 state를 바꿔 또 그립니다.
  // (어긴 규칙: set-state-in-effect)
  useEffect(() => {
    setFound(MENU.filter((m) => m.includes(text)));
  }, [text]);

  return (
    <div className="stack">
      <input
        className="input"
        aria-label="메뉴 찾기"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <span>{found.join(', ')}</span>
      <RenderBadge name="Search" watch={{ text, found }} />
    </div>
  );
}
