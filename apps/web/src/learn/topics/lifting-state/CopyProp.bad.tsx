import { useState } from 'react';

export default function Discount() {
  const [price, setPrice] = useState(4000);
  return (
    <div className="row">
      <button type="button" className="btn" onClick={() => setPrice(price - 500)}>
        500원 할인
      </button>
      <PriceTag price={price} />
    </div>
  );
}

function PriceTag({ price }: { price: number }) {
  // 문제: useState의 처음 값은 처음 한 번만 쓰입니다. 부모의 가격이 바뀌어도 여기는 그대로입니다.
  const [shown] = useState(price);
  return <strong className="num">{shown}원</strong>;
}
