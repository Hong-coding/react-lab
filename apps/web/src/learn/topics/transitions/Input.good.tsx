import { useDeferredValue, useState } from 'react';

export default function Search() {
  // 입력칸은 항상 급한 일입니다. 늦어도 되는 쪽에만 지연 값을 씁니다.
  const [text, setText] = useState('');
  const slowText = useDeferredValue(text);
  return (
    <div className="stack">
      <input
        className="input"
        aria-label="검색"
        placeholder="한글을 빠르게 쳐 보세요"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <span>찾는 말: {slowText || '없음'}</span>
    </div>
  );
}
