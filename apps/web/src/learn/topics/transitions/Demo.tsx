import { memo, useDeferredValue, useState } from 'react';
import { burn } from '../../ui/helpers';

export default function Demo() {
  const [text, setText] = useState('');
  const [defer, setDefer] = useState(false);
  const deferredText = useDeferredValue(text);
  const listText = defer ? deferredText : text;

  return (
    <div className="stack">
      <label>
        <input type="checkbox" checked={defer} onChange={(e) => setDefer(e.target.checked)} />{' '}
        useDeferredValue 쓰기
      </label>
      <input
        className="input"
        aria-label="느린 목록 거르기"
        placeholder="빠르게 여러 글자를 쳐 보세요"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {/* 값이 아직 따라오지 못했으면 흐리게 보여 줍니다. */}
      <div style={{ opacity: listText === text ? 1 : 0.4 }}>
        <SlowList text={listText} />
      </div>
    </div>
  );
}

/** memo가 있어야 text가 그대로일 때 이 무거운 그리기를 건너뜁니다. */
const SlowList = memo(function SlowList({ text }: { text: string }) {
  return (
    <ul style={{ height: 150, overflow: 'auto', margin: 0 }}>
      {Array.from({ length: 250 }, (_, i) => (
        <SlowRow key={i} label={`${text || '메뉴'} ${i + 1}`} />
      ))}
    </ul>
  );
});

function SlowRow({ label }: { label: string }) {
  burn(0.6);
  return <li>{label}</li>;
}
