import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ThemeContext, type ThemeChoice } from './themeContext';

const STORAGE_KEY = 'react-lab:theme';

/**
 * 테마는 드물게 바뀌고 여러 곳에서 읽으므로 Context에 잘 맞는 상태입니다.
 * 장바구니처럼 자주 바뀌는 값을 여기 함께 넣으면 읽는 곳이 전부 다시 그려집니다.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState<ThemeChoice>(readSaved);

  useEffect(() => {
    // 운영체제 설정은 React 밖에 있는 값이라, 바뀌는지 구독해 맞춰야 합니다.
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = choice === 'dark' || (choice === 'system' && media.matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [choice]);

  const change = useCallback((next: ThemeChoice) => {
    localStorage.setItem(STORAGE_KEY, next);
    setChoice(next);
  }, []);

  // 객체를 매번 새로 만들면 값이 같아도 "바뀌었다"고 여겨 읽는 곳이 모두 다시 그려집니다.
  const value = useMemo(() => ({ choice, change }), [choice, change]);
  return <ThemeContext value={value}>{children}</ThemeContext>;
}

function readSaved(): ThemeChoice {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === 'light' || saved === 'dark' ? saved : 'system';
}
