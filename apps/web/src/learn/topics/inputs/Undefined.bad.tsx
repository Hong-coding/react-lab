import { useState } from 'react';

export default function CouponInput() {
  // 문제: 처음 값이 undefined라 React가 "비제어 입력"으로 봅니다.
  // "지우기"를 눌러도 브라우저가 쥔 글자는 그대로 남고, 콘솔에 경고가 나옵니다.
  const [code, setCode] = useState<string>();
  return (
    <div className="row">
      <input
        className="input"
        aria-label="쿠폰 번호"
        value={code}
        onChange={(e) => setCode(e.target.value)}
      />
      <button type="button" className="btn" onClick={() => setCode(undefined)}>
        지우기
      </button>
      <span>값: {code ?? '없음'}</span>
    </div>
  );
}
