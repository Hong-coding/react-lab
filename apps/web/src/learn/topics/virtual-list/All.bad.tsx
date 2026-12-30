import { useState } from 'react';

export default function Orders() {
  const [picked, setPicked] = useState(0);
  return (
    <div className="stack">
      <strong>고른 주문: {picked || '없음'}</strong>
      <ul style={{ height: 180, overflow: 'auto', margin: 0 }}>
        {/* 문제: 하나를 고를 때마다 4천 줄을 모두 다시 그립니다. */}
        {Array.from({ length: 4000 }, (_, i) => (
          <li key={i}>
            <button type="button" className="btn" onClick={() => setPicked(i + 1)}>
              {i + 1}번 {picked === i + 1 && '✓'}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
