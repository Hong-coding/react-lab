import { useState } from 'react';

const MAX = 10;

/** 옆의 테스트 파일이 확인하는 컴포넌트입니다. 테스트는 이 안의 state를 전혀 모릅니다. */
export default function CupCounter() {
  const [cups, setCups] = useState(1);
  return (
    <div className="row">
      <button type="button" className="btn" disabled={cups <= 1} onClick={() => setCups(cups - 1)}>
        빼기
      </button>
      <strong role="status">{cups}잔</strong>
      <button
        type="button"
        className="btn"
        disabled={cups >= MAX}
        onClick={() => setCups(cups + 1)}
      >
        더하기
      </button>
    </div>
  );
}
