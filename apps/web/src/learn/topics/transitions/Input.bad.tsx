import { useState, useTransition } from 'react';

export default function Search() {
  const [text, setText] = useState('');
  const [, startTransition] = useTransition();
  return (
    <input
      className="input"
      aria-label="검색"
      placeholder="한글을 빠르게 쳐 보세요"
      value={text}
      // 문제: 입력칸의 값 자체를 "늦어도 되는 일"로 미뤘습니다.
      // 화면의 글자가 늦게 따라와 글자가 빠지거나 순서가 꼬입니다.
      onChange={(e) => {
        const next = e.target.value;
        startTransition(() => setText(next));
      }}
    />
  );
}
