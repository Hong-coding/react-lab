import { useState } from 'react';

export default function Like() {
  const [on, setOn] = useState(false);
  return (
    // 문제: Tab으로 갈 수 없고 Enter로 눌리지 않습니다. 낭독기는 하트 모양 글자만 읽습니다.
    // (어긴 규칙: click-events-have-key-events, no-static-element-interactions)
    <div className="btn" onClick={() => setOn(!on)}>
      {on ? '♥' : '♡'}
    </div>
  );
}
