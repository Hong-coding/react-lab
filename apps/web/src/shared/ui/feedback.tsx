import type { ReactNode } from 'react';
import { ApiError } from '../api/client';
import styles from './feedback.module.css';

/** role="status"라서 화면을 보지 못하는 사람에게도 "불러오는 중"이 읽힙니다. */
export function Loading({ label = '불러오는 중입니다' }: { label?: string }) {
  return (
    <div className={styles.center} role="status">
      <span className={styles.spinner} aria-hidden="true" />
      {label}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className={styles.center}>
      <strong>{title}</strong>
      {children}
    </div>
  );
}

/** 무엇이 잘못됐는지와 지금 할 수 있는 일을 함께 보여 줍니다. */
export function ErrorView({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div className={styles.center} role="alert">
      <strong>{errorMessage(error)}</strong>
      {onRetry && (
        <button type="button" className="btn" onClick={onRetry}>
          다시 시도
        </button>
      )}
    </div>
  );
}

function errorMessage(error: unknown): string {
  // 우리 서버가 만든 문구만 그대로 보여 줍니다. 다른 오류의 영어 메시지는 도움이 되지 않습니다.
  return error instanceof ApiError ? error.message : '화면을 그리다 문제가 생겼습니다.';
}
