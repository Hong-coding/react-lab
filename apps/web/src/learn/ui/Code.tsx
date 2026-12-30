import { Highlight, Prism, themes } from 'prism-react-renderer';
import styles from './Code.module.css';

// 이 라이브러리에는 자바 문법이 들어 있지 않아, 비슷한 언어의 문법에 자바의 낱말만 더합니다.
Prism.languages.java = Prism.languages.extend('clike', {
  string: { pattern: /"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"/, greedy: true },
  'class-name': /\b[A-Z]\w*\b/,
  keyword:
    /\b(?:abstract|boolean|break|byte|case|catch|char|class|continue|default|do|double|else|enum|extends|final|finally|float|for|if|implements|import|instanceof|int|interface|long|new|null|package|private|protected|public|record|return|short|static|super|switch|synchronized|this|throw|throws|try|var|void|volatile|while|yield)\b/,
});
Prism.languages.insertBefore('java', 'function', {
  annotation: { pattern: /@\w+(?:\.\w+)*/, alias: 'attr-name' },
});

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
