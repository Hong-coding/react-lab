import { useEffect, useState } from 'react';

export default function Alarm() {
  const [level, setLevel] = useState(1);
  const [rings, setRings] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setRings((r) => r + 1), 1000);
    return () => window.clearInterval(timer);
    // 타이머는 음량과 상관이 없으므로 level을 의존성에 넣을 이유도 없습니다.
  }, []);

  return (
    <div className="row">
      <button type="button" className="btn" onClick={() => setLevel(level + 1)}>
        음량 {level}
      </button>
      <span className="num">울린 횟수 {rings}</span>
    </div>
  );
}
