import { useSearchParams } from 'react-router';
import { RouterSandbox } from '../../ui/RouterSandbox';

const MENU = {
  커피: ['아메리카노', '카페라떼', '콜드브루'],
  차: ['얼그레이', '유자차'],
  빵: ['소금빵', '크루아상', '스콘'],
};

export default function Demo() {
  return <RouterSandbox routes={[{ path: '/', element: <Menu /> }]} />;
}

function Menu() {
  const [params, setParams] = useSearchParams();
  // 주소에서 읽습니다. useState로 한 벌 더 두지 않습니다.
  const kind = params.get('kind') ?? '';
  const q = params.get('q') ?? '';

  const change = (name: string, value: string, replace = false) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace });
  };

  const found = Object.entries(MENU)
    .filter(([name]) => !kind || name === kind)
    .flatMap(([, items]) => items)
    .filter((name) => name.includes(q));

  return (
    <div className="stack">
      <div className="row" role="group" aria-label="종류">
        {['', ...Object.keys(MENU)].map((name) => (
          <button
            key={name}
            type="button"
            className="btn"
            aria-pressed={kind === name}
            onClick={() => change('kind', name)}
          >
            {name || '전체'}
          </button>
        ))}
      </div>
      <input
        className="input"
        aria-label="이름"
        placeholder="이름"
        value={q}
        onChange={(e) => change('q', e.target.value, true)}
      />
      <span>{found.join(', ') || '없음'}</span>
    </div>
  );
}
