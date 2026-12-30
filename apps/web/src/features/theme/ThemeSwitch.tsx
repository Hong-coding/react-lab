import { useTheme, type ThemeChoice } from './themeContext';

const LABEL: Record<ThemeChoice, string> = { system: '자동', light: '밝게', dark: '어둡게' };

export function ThemeSwitch() {
  const { choice, change } = useTheme();
  return (
    <select
      className="btn"
      aria-label="화면 밝기"
      value={choice}
      onChange={(e) => change(e.target.value as ThemeChoice)}
    >
      {Object.entries(LABEL).map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
}
