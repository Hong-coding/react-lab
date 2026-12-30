import { Highlight, themes } from 'prism-react-renderer';
import styles from './Code.module.css';

export function Code({ code, language = 'tsx' }: { code: string; language?: string }) {
  return (
    <Highlight code={code.trimEnd()} language={language} theme={themes.vsDark}>
      {({ tokens, getLineProps, getTokenProps }) => (
        // 가로로 긴 코드는 이 상자 안에서만 스크롤합니다. tabIndex가 있어야 키보드로도 스크롤됩니다.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        <pre className={styles.code} tabIndex={0}>
          {tokens.map((line, i) => (
            <div key={i} {...getLineProps({ line })}>
              <span className={styles.no} aria-hidden="true">
                {i + 1}
              </span>
              {line.map((token, j) => (
                <span key={j} {...getTokenProps({ token })} />
              ))}
            </div>
          ))}
        </pre>
      )}
    </Highlight>
  );
}
