import { useState } from 'react';

export default function CouponInput() {
  // 빈칸은 undefined가 아니라 빈 문자열입니다. 처음부터 끝까지 제어 입력으로 남습니다.
  const [code, setCode] = useState('');
  return (
    <div className="row">
      <input
        className="input"
        aria-label="쿠폰 번호"
        value={code}
        onChange={(e) => setCode(e.target.value)}
      />
      <button type="button" className="btn" onClick={() => setCode('')}>
        지우기
      </button>
      <span>값: {code || '없음'}</span>
    </div>
  );
}
