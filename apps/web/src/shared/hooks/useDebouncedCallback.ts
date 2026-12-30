import { useCallback, useEffect, useRef } from 'react';

/**
 * 마지막 호출 뒤 delay만큼 조용하면 한 번만 실행합니다.
 * callback을 ref에 담아 두는 이유: 타이머가 울릴 때는 그 순간의 최신 함수를 불러야 합니다.
 */
export function useDebouncedCallback<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delay: number,
): (...args: Args) => void {
  const latest = useRef(callback);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    latest.current = callback;
  });
  // 화면을 떠난 뒤에 실행되지 않게 정리합니다.
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return useCallback(
    (...args: Args) => {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => latest.current(...args), delay);
    },
    [delay],
  );
}
