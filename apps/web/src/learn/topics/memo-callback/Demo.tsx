import { useMemo, useState } from 'react';

const NUMBERS = Array.from({ length: 200_000 }, (_, i) => `주문-${(i * 7919) % 200_000}`);

/** 일부러 무거운 계산입니다. 20만 건을 거르고 정렬합니다. */
function search(keyword: string) {
  const started = performance.now();
  const found = NUMBERS.filter((n) => n.includes(keyword)).toSorted();
  return { found, ms: performance.now() - started, at: started };
}

export default function Demo() {
  const [keyword, setKeyword] = useState('99');
  const [other, setOther] = useState(0);
  const [remember, setRemember] = useState(false);

  return (
    <div className="stack">
      <div className="row">
        <input
          className="input"
          style={{ width: 160 }}
          aria-label="주문 번호 찾기"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <button type="button" className="btn" onClick={() => setOther(other + 1)}>
          상관없는 숫자 {other}
        </button>
        <label>
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />{' '}
          useMemo로 기억하기
        </label>
      </div>
      {remember ? <Remembered keyword={keyword} /> : <EveryTime keyword={keyword} />}
    </div>
  );
}

function EveryTime({ keyword }: { keyword: string }) {
  // 부모가 다시 그려질 때마다 20만 건을 또 훑습니다.
  return <Result {...search(keyword)} />;
}

function Remembered({ keyword }: { keyword: string }) {
  // keyword가 그대로면 지난 결과를 돌려줍니다.
  const result = useMemo(() => search(keyword), [keyword]);
  return <Result {...result} />;
}

function Result({ found, ms, at }: ReturnType<typeof search>) {
  return (
    <p className="num" style={{ margin: 0 }}>
      {found.length.toLocaleString()}건 · 계산에 {ms.toFixed(1)}ms · {(at / 1000).toFixed(1)}초
      시점에 계산한 결과
    </p>
  );
}
