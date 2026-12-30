import { useState } from 'react';

export default function Cart() {
  const [quantity, setQuantity] = useState(1);
  // 문제: 계산하면 나오는 합계를 따로 기억합니다. 바꾸는 곳 하나가 빠뜨리면 바로 어긋납니다.
  const [total, setTotal] = useState(4000);

  const add = () => {
    setQuantity(quantity + 1);
    setTotal(total + 4000);
  };
  const reset = () => setQuantity(1); // setTotal을 잊었습니다.

  return (
    <div className="row">
      <button type="button" className="btn" onClick={add}>
        하나 더
      </button>
      <button type="button" className="btn" onClick={reset}>
        한 잔으로
      </button>
      <span className="num">
        4,000원 × {quantity} = {total.toLocaleString()}원
      </span>
    </div>
  );
}
