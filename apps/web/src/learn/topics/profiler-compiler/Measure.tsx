import { Profiler, useRef, useState } from 'react';
import { burn } from '../../ui/helpers';

export default function Measure() {
  const [rows, setRows] = useState(50);
  const output = useRef<HTMLOutputElement>(null);
  return (
    <div className="stack">
      <div className="row">
        <button type="button" className="btn" onClick={() => setRows(50)}>
          50줄
        </button>
        <button type="button" className="btn" onClick={() => setRows(300)}>
          300줄
        </button>
        <output ref={output} className="num" />
      </div>
      <Profiler
        id="목록"
        onRender={(_id, phase, actualDuration) => {
          // state에 넣으면 재려고 또 그리게 되므로 화면 글자를 직접 바꿉니다.
          if (output.current) {
            output.current.textContent = `${phase === 'mount' ? '처음' : '다시'} 그리는 데 ${actualDuration.toFixed(1)}ms`;
          }
        }}
      >
        <ul style={{ height: 90, overflow: 'auto', margin: 0 }}>
          {Array.from({ length: rows }, (_, i) => (
            <Row key={i} no={i + 1} />
          ))}
        </ul>
      </Profiler>
    </div>
  );
}

function Row({ no }: { no: number }) {
  burn(0.2);
  return <li>{no}번</li>;
}
