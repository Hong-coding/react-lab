import { useState } from 'react';

export default function Cart() {
  const [quantity, setQuantity] = useState(1);
  // 원본은 수량 하나입니다. 합계는 언제나 수량에서 나옵니다.
  const total = quantity * 4000;
  return (
    <div className="row">
      <button type="button" className="btn" onClick={() => setQuantity(quantity + 1)}>
        하나 더
      </button>
      <button type="button" className="btn" onClick={() => setQuantity(1)}>
        한 잔으로
      </button>
      <span className="num">
        4,000원 × {quantity} = {total.toLocaleString()}원
      </span>
    </div>
  );
}
