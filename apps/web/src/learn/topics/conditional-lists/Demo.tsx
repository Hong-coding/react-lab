import { useState } from 'react';

const MENU = [
  { id: 1, name: '아메리카노', soldOut: false },
  { id: 2, name: '카페라떼', soldOut: true },
  { id: 3, name: '바닐라 라떼', soldOut: false },
  { id: 4, name: '레몬에이드', soldOut: false },
];

export default function Demo() {
  const [text, setText] = useState('');
  const found = MENU.filter((m) => m.name.includes(text));

  return (
    <div className="stack">
      <input
        className="input"
        aria-label="메뉴 찾기"
        placeholder="라떼, 에이드, 피자를 넣어 보세요"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {found.length === 0 ? (
        <p>'{text}' 메뉴는 없습니다.</p>
      ) : (
        <ul>
          {found.map((m) => (
            <li key={m.id}>
              {m.name} {m.soldOut && <em>품절</em>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
