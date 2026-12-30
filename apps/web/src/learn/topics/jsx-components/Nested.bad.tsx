import { useState } from 'react';

export default function OrderBox() {
  const [count, setCount] = useState(0);

  // 문제: OrderBox가 그려질 때마다 NameInput이라는 "새 함수"가 만들어집니다.
  // React는 다른 컴포넌트로 보고 입력칸을 부순 뒤 새로 만듭니다. (어긴 규칙: static-components)
  function NameInput() {
    return (
      <input className="input" aria-label="이름" placeholder="이름을 적고 아래 버튼을 누르세요" />
    );
  }

  return (
    <div className="stack">
      <NameInput />
      <button type="button" className="btn" onClick={() => setCount(count + 1)}>
        수량 {count}
      </button>
    </div>
  );
}
