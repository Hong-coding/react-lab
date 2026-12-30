import { createPortal } from 'react-dom';
import { useToastStore } from './toast';
import styles from './toast.module.css';

/** 영역을 미리 그려 둬야 새 메시지가 생겼을 때 화면 낭독기가 알아차립니다. */
export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  return createPortal(
    <div className={styles.region} role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={styles.toast} data-tone={t.tone}>
          {t.message}
        </div>
      ))}
    </div>,
    document.body,
  );
}
