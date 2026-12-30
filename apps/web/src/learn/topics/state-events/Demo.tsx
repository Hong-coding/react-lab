import { useState } from 'react';
import { RenderBadge } from '@/devtools/RenderBadge';

export default function Demo() {
  return (
    <div className="stack">
      <Counter />
      <Order />
    </div>
  );
}

function Counter() {
  const [count, setCount] = useState(0);

  const addThreeByValue = () => {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
  };
  const addThreeByFunction = () => {
    setCount((c) => c + 1);
    setCount((c) => c + 1);
    setCount((c) => c + 1);
  };

  return (
    <div className="row">
      <strong className="num">수량 {count}</strong>
      <button type="button" className="btn" onClick={addThreeByValue}>
        세 번 더하기(값으로)
      </button>
      <button type="button" className="btn" onClick={addThreeByFunction}>
        세 번 더하기(함수로)
      </button>
      <RenderBadge name="Counter" watch={{ count }} />
    </div>
  );
}

function Order() {
  const [order, setOrder] = useState({ size: '보통', shots: 1 });
  return (
    <div className="row">
      <strong>
        {order.size} 컵, 샷 {order.shots}번
      </strong>
      {/* 펼쳐서(...) 새 객체를 만들고 바꿀 항목만 덮어씁니다. */}
      <button type="button" className="btn" onClick={() => setOrder({ ...order, size: '큰' })}>
        큰 컵으로
      </button>
      <button
        type="button"
        className="btn"
        onClick={() => setOrder({ ...order, shots: order.shots + 1 })}
      >
        샷 추가
      </button>
      <RenderBadge name="Order" watch={{ order }} />
    </div>
  );
}
