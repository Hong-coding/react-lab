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

// 받은 값을 그대로 씁니다. 원본이 하나뿐이라 어긋날 수 없습니다.
function PriceTag({ price }: { price: number }) {
  return <strong className="num">{price}원</strong>;
}
