import { useState } from 'react';
import { heavyList } from './heavyList';

export default function Demo() {
  return (
    <div className="row" style={{ alignItems: 'stretch' }}>
      <Plain />
      <Compiled />
    </div>
  );
}

function Plain() {
  const [count, setCount] = useState(0);
  const [size, setSize] = useState(500);
  const list = heavyList('그대로', size);
  return (
    <section className="card stack" aria-label="그대로">
      <strong>그대로</strong>
      <button type="button" className="btn" onClick={() => setCount(count + 1)}>
        상관없는 숫자 {count}
      </button>
      <button type="button" className="btn" onClick={() => setSize(size + 100)}>
        목록 {size}개
      </button>
      <span className="num">{list.label}</span>
    </section>
  );
}

function Compiled() {
  'use memo';
  // 위 컴포넌트와 글자까지 같은 코드입니다. 다른 것은 바로 위의 표시 한 줄뿐입니다.
  const [count, setCount] = useState(0);
  const [size, setSize] = useState(500);
  const list = heavyList('컴파일러', size);
  return (
    <section className="card stack" aria-label="React Compiler">
      <strong>React Compiler</strong>
      <button type="button" className="btn" onClick={() => setCount(count + 1)}>
        상관없는 숫자 {count}
      </button>
      <button type="button" className="btn" onClick={() => setSize(size + 100)}>
        목록 {size}개
      </button>
      <span className="num">{list.label}</span>
    </section>
  );
}
