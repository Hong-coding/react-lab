import { useEffect, useRef, type RefObject } from 'react';

/** 요소가 화면에 들어오면 알려 줍니다. 스크롤 이벤트마다 위치를 재는 것보다 훨씬 가볍습니다. */
export function useInView<T extends Element>(
  onEnter: () => void,
  enabled: boolean,
): RefObject<T | null> {
  const ref = useRef<T>(null);
  const latest = useRef(onEnter);
  useEffect(() => {
    latest.current = onEnter;
  });

  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) latest.current();
      },
      // 바닥에 닿기 300px 전에 미리 불러와 기다리는 느낌을 줄입니다.
      { rootMargin: '300px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [enabled]);

  return ref;
}
