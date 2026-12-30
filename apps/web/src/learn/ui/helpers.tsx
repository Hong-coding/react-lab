import { Link } from 'react-router';

/** 느린 서버를 흉내 냅니다. 요청 자체는 진짜 API로 갑니다. */
export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** 일부러 CPU를 붙잡아 "그리는 데 오래 걸리는 컴포넌트"를 만듭니다. */
export function burn(ms: number): void {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    // 시간만 보냅니다.
  }
}

export function NeedLogin() {
  return (
    <p className="notice">
      이 예제는 로그인한 뒤에 볼 수 있습니다. <Link to="/login?next=/learn">로그인하기</Link>
    </p>
  );
}
