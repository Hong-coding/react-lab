import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import styles from './Modal.module.css';

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

const FOCUSABLE =
  'a[href],button:not(:disabled),input:not(:disabled),select,textarea,[tabindex="0"]';

/**
 * 부모의 overflow: hidden이나 z-index에 갇히지 않도록 body 바로 아래에 그립니다(포털).
 * 열릴 때 안으로 초점을 옮기고, Tab이 밖으로 못 나가게 하고, 닫히면 원래 자리로 돌려줍니다.
 */
export function Modal({ title, onClose, children }: Props) {
  const titleId = useId();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const before = document.activeElement;
    box.current?.focus();
    return () => {
      if (before instanceof HTMLElement) before.focus();
    };
  }, []);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = box.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
    const first = items?.[0];
    const last = items?.[items.length - 1];
    if (!first || !last) return;
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === box.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return createPortal(
    <div className={styles.layer}>
      <button
        type="button"
        className={styles.backdrop}
        onClick={onClose}
        aria-label="창 닫기"
        tabIndex={-1}
      />
      {/* 대화 상자가 키보드 입력을 받아야 하므로 이 규칙만 예외로 둡니다. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        ref={box}
        className={styles.box}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
    </div>,
    document.body,
  );
}

interface ConfirmProps {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** 버튼에 "확인"이 아니라 실제로 일어날 일을 적습니다. 무엇을 누르는지 헷갈리지 않습니다. */
export function ConfirmModal(props: ConfirmProps) {
  const { title, message, confirmLabel, cancelLabel = '취소', busy, onConfirm, onCancel } = props;
  return (
    <Modal title={title} onClose={onCancel}>
      <p>{message}</p>
      <div className={styles.actions}>
        <button type="button" className="btn" onClick={onCancel}>
          {cancelLabel}
        </button>
        <button type="button" className="btn btn-danger" disabled={busy} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
