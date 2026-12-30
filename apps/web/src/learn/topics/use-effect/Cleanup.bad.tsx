import { useEffect, useState } from 'react';

export default function Alarm() {
  const [level, setLevel] = useState(1);
  const [rings, setRings] = useState(0);

  useEffect(() => {
    window.setInterval(() => setRings((r) => r + 1), 1000);
    // 문제: 끄는 코드가 없습니다. level이 바뀔 때마다 타이머가 하나씩 쌓입니다.
  }, [level]);

  return (
    <div className="row">
      <button type="button" className="btn" onClick={() => setLevel(level + 1)}>
        음량 {level}
      </button>
      <span className="num">울린 횟수 {rings}</span>
    </div>
  );
}
