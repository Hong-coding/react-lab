import { createContext, use } from 'react';

export type ThemeChoice = 'light' | 'dark' | 'system';

export const ThemeContext = createContext<{
  choice: ThemeChoice;
  change: (next: ThemeChoice) => void;
} | null>(null);

/** Provider 밖에서 쓰면 바로 알려 줍니다. 조용히 기본값을 쓰면 왜 안 바뀌는지 찾기 어렵습니다. */
export function useTheme() {
  const theme = use(ThemeContext);
  if (!theme) throw new Error('useTheme은 ThemeProvider 안에서만 쓸 수 있습니다.');
  return theme;
}
