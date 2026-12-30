import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { RouterSandbox } from '../../ui/RouterSandbox';

export default function Demo() {
  return <RouterSandbox routes={[{ path: '/', element: <Tabs /> }]} />;
}

function Tabs() {
  const [params, setParams] = useSearchParams();
  // 문제: 주소와 state에 같은 값을 두 벌 둡니다. 뒤로 가면 주소만 바뀌고 화면은 그대로입니다.
  const [tab, setTab] = useState(params.get('tab') ?? '메뉴');
  const open = (next: string) => {
    setTab(next);
    setParams({ tab: next });
  };
  return (
    <div className="row">
      {['메뉴', '위치', '후기'].map((name) => (
        <button
          key={name}
          type="button"
          className="btn"
          aria-pressed={tab === name}
          onClick={() => open(name)}
        >
          {name}
        </button>
      ))}
      <span>{tab} 화면</span>
    </div>
  );
}
