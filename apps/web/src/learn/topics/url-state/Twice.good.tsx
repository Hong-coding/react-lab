import { useSearchParams } from 'react-router';
import { RouterSandbox } from '../../ui/RouterSandbox';

export default function Demo() {
  return <RouterSandbox routes={[{ path: '/', element: <Tabs /> }]} />;
}

function Tabs() {
  const [params, setParams] = useSearchParams();
  // 주소가 유일한 원본입니다. 뒤로 가면 주소가 바뀌고, 화면은 그 주소를 그대로 그립니다.
  const tab = params.get('tab') ?? '메뉴';
  return (
    <div className="row">
      {['메뉴', '위치', '후기'].map((name) => (
        <button
          key={name}
          type="button"
          className="btn"
          aria-pressed={tab === name}
          onClick={() => setParams({ tab: name })}
        >
          {name}
        </button>
      ))}
      <span>{tab} 화면</span>
    </div>
  );
}
