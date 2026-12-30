import { useEffect, useState } from 'react';

export default function Demo() {
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(1);
  const [seconds, setSeconds] = useState(0);
  const [log, setLog] = useState<string[]>([]);

  useEffect(() => {
    if (!running) return;
    const write = (text: string) => setLog((before) => [text, ...before].slice(0, 6));

    const timer = window.setInterval(() => {
      // 함수로 바꾸므로 seconds를 의존성에 넣지 않아도 되고, 1초마다 타이머를 다시 켤 일도 없습니다.
      setSeconds((s) => s + step);
      write(`${step}씩 더하는 타이머가 울림`);
    }, 1000);

    return () => {
      window.clearInterval(timer);
      write(`정리: ${step}씩 더하는 타이머를 끔`);
    };
  }, [running, step]);

  return (
    <div className="stack">
      <div className="row">
        <strong className="num">{seconds}</strong>
        <button type="button" className="btn" onClick={() => setRunning(!running)}>
          {running ? '멈추기' : '시작'}
        </button>
        <button type="button" className="btn" onClick={() => setStep(step === 1 ? 10 : 1)}>
          {step === 1 ? '10씩 더하기로' : '1씩 더하기로'}
        </button>
      </div>
      <ol aria-label="effect 기록" style={{ minHeight: 150, margin: 0 }}>
        {log.map((line, i) => (
          <li key={log.length - i}>{line}</li>
        ))}
      </ol>
    </div>
  );
}
