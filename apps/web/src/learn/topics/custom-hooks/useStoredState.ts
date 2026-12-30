import { useState } from 'react';

/** useState처럼 쓰지만 값을 브라우저에 남깁니다. 새로고침해도 그대로입니다. */
export function useStoredState(key: string, initial: string): [string, (next: string) => void] {
  // 함수로 넘기면 처음 한 번만 읽습니다. 그릴 때마다 저장소를 읽지 않습니다.
  const [value, setValue] = useState(() => localStorage.getItem(key) ?? initial);

  // 저장은 "바꿨기 때문에" 하는 일이라 effect가 아니라 바꾸는 함수 안에서 합니다.
  const change = (next: string) => {
    localStorage.setItem(key, next);
    setValue(next);
  };
  return [value, change];
}
