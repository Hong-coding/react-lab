import { useState } from 'react';

export default function Like() {
  const [on, setOn] = useState(false);
  return (
    <button
      type="button"
      className="btn"
      aria-pressed={on}
      aria-label="즐겨찾기"
      onClick={() => setOn(!on)}
    >
      {on ? '♥' : '♡'}
    </button>
  );
}
