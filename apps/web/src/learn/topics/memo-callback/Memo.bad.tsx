import { memo, useState } from 'react';
import { RenderBadge } from '@/devtools/RenderBadge';

export default function Picker() {
  const [count, setCount] = useState(0);
  const [picked, setPicked] = useState('');
  return (
    <div className="stack">
      <button type="button" className="btn" onClick={() => setCount(count + 1)}>
        상관없는 숫자 {count}
      </button>
      {/* 문제: memo로 감쌌지만 함수와 객체를 매번 새로 만들어 넘겨 소용이 없습니다. */}
      <Row onSelect={() => setPicked('라떼')} option={{ size: '큰 컵' }} />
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
