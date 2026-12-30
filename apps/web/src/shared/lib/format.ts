// Intl 객체는 만드는 비용이 커서 모듈에서 한 번만 만듭니다.
const wonFormat = new Intl.NumberFormat('ko-KR');
const dateTimeFormat = new Intl.DateTimeFormat('ko-KR', {
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

export const formatWon = (value: number) => `${wonFormat.format(value)}원`;
export const formatDateTime = (iso: string) => dateTimeFormat.format(new Date(iso));

/** 클래스 이름을 조건에 따라 합칩니다. 거짓인 값은 빠집니다. */
export const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(' ');
