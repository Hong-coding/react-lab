import { useState } from 'react';

export default function OrderBox() {
  const [count, setCount] = useState(0);
  return (
    <div className="stack">
      <NameInput />
      <button type="button" className="btn" onClick={() => setCount(count + 1)}>
        수량 {count}
      </button>
    </div>
  );
}

// 파일 바깥쪽에 두면 항상 같은 함수라, 입력칸이 그대로 유지됩니다.
function NameInput() {
  return (
    <input className="input" aria-label="이름" placeholder="이름을 적고 아래 버튼을 누르세요" />
  );
}
