import { useEffect, useRef, useState } from 'react';

export default function Demo() {
  return (
    <div className="stack">
      <FocusBox />
      <Stopwatch />
    </div>
  );
}

function FocusBox() {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="row">
      <input ref={input} className="input" style={{ width: 220 }} aria-label="주문 번호" />
      <button
        type="button"
        className="btn"
        onClick={() => {
          input.current?.focus();
          input.current?.select();
        }}
      >
        입력칸으로 가기
      </button>
    </div>
  );
}

function Stopwatch() {
  const [tenths, setTenths] = useState(0);
  const [running, setRunning] = useState(false);
  // 화면에 보이지 않는 값이라 ref에 둡니다. 바꿔도 다시 그리지 않습니다.
  const timer = useRef<number | undefined>(undefined);

  // 재는 도중에 화면을 떠나도 타이머가 남지 않게 합니다.
  useEffect(() => () => window.clearInterval(timer.current), []);

  const toggle = () => {
    if (running) window.clearInterval(timer.current);
    else timer.current = window.setInterval(() => setTenths((t) => t + 1), 100);
    setRunning(!running);
  };

  return (
    <div className="row">
      <strong className="num">{(tenths / 10).toFixed(1)}초</strong>
      <button type="button" className="btn" onClick={toggle}>
        {running ? '멈추기' : '재기'}
      </button>
    </div>
  );
}
