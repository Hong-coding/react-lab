import { useState } from 'react';
import { useDebouncedCallback } from '@/shared/hooks/useDebouncedCallback';

interface Props {
  value: string;
  onSearch: (text: string) => void;
}

/**
 * 입력 중인 글자는 이 컴포넌트의 state, 확정된 검색어는 URL입니다.
 * 글자마다 URL을 바꾸면 "ㄹ", "라", "랕"마다 요청이 나가므로 0.3초 멈췄을 때만 알립니다.
 */
export function SearchBox({ value, onSearch }: Props) {
  const [text, setText] = useState(value);
  const [sent, setSent] = useState(value);
  const [seenValue, setSeenValue] = useState(value);

  // 뒤로 가기처럼 바깥에서 검색어가 바뀐 경우에만 입력칸을 맞춥니다.
  // 내가 보낸 값이 돌아온 것이라면 그사이 더 친 글자를 지우면 안 됩니다.
  // effect가 아니라 그리는 중에 바꾸면, 옛 글자가 한 번 보였다 바뀌는 깜빡임이 없습니다.
  if (value !== seenValue) {
    setSeenValue(value);
    if (value !== sent) {
      setText(value);
      setSent(value);
    }
  }

  const search = (next: string) => {
    setSent(next.trim());
    onSearch(next.trim());
  };
  const searchLater = useDebouncedCallback(search, 300);

  return (
    <input
      className="input"
      type="search"
      aria-label="상품 이름 검색"
      placeholder="상품 이름으로 찾기"
      value={text}
      maxLength={50}
      onChange={(e) => {
        setText(e.target.value);
        searchLater(e.target.value);
      }}
    />
  );
}
