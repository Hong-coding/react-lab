import { Suspense, use, useState } from 'react';
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary';
import { ErrorView, Loading } from '@/shared/ui/feedback';
import { loadSource } from '../sources';
import { Code } from './Code';
import styles from './ui.module.css';

/** 파일 하나를 접었다 폈다 하며 보여 줍니다. 펼칠 때 내려받습니다. */
export function SourceView({
  path,
  note,
  defaultOpen = false,
}: {
  path: string;
  note?: string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={styles.source}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span aria-hidden="true">{open ? '▾' : '▸'}</span>
        <span>
          <code>{path}</code>
          {note && <span className={styles.note}>{note}</span>}
        </span>
      </button>
      {open && (
        <ErrorBoundary fallback={(error) => <ErrorView error={error} />}>
          <Suspense fallback={<Loading label="소스를 읽는 중입니다" />}>
            <Source path={path} />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}

function Source({ path }: { path: string }) {
  // use()는 Promise가 끝날 때까지 이 컴포넌트를 멈춥니다. 그동안 위의 Suspense가 로딩을 그립니다.
  const code = use(loadSource(path));
  return <Code code={code} language={path.endsWith('.css') ? 'css' : 'tsx'} />;
}
