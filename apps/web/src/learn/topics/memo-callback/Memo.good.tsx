import { memo, useCallback, useState } from 'react';
import { RenderBadge } from '@/devtools/RenderBadge';

// 바뀌지 않는 값은 컴포넌트 밖에 두면 useMemo도 필요 없습니다.
const OPTION = { size: '큰 컵' };

export default function Picker() {
  const [count, setCount] = useState(0);
  const [picked, setPicked] = useState('');
  const select = useCallback(() => setPicked('라떼'), []);
  return (
    <div className="stack">
      <button type="button" className="btn" onClick={() => setCount(count + 1)}>
        상관없는 숫자 {count}
      </button>
      <Row onSelect={select} option={OPTION} />
      <span>고른 것: {picked || '없음'}</span>
    </div>
  );
}

const Row = memo(function Row(props: { onSelect: () => void; option: { size: string } }) {
  return (
    <div className="row">
      <button type="button" className="btn" onClick={props.onSelect}>
        라떼 {props.option.size}
      </button>
      <RenderBadge name="Row" watch={props} />
    </div>
  );
});
