import { useId, type ReactNode } from 'react';

interface ControlProps {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
}

interface Props {
  label: string;
  error?: string;
  hint?: string;
  /** 입력 요소가 무엇이든 쓸 수 있게, 연결에 필요한 속성만 만들어 넘깁니다. */
  children: (control: ControlProps) => ReactNode;
}

/**
 * 라벨·도움말·오류를 입력과 id로 잇습니다. 이어져 있어야 화면 낭독기가 함께 읽어 줍니다.
 * 오류에는 role="alert"도 붙여, 초점이 다른 곳에 있어도 새로 생긴 순간 알립니다.
 */
export function Field({ label, error, hint, children }: Props) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': note ? noteId : undefined,
      })}
      {note && (
        <small
          id={noteId}
          className={error ? 'field-error' : undefined}
          role={error ? 'alert' : undefined}
        >
          {note}
        </small>
      )}
    </div>
  );
}
