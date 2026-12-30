import { useState } from 'react';

export default function Toppings() {
  const [toppings, setToppings] = useState(['시럽']);

  // 옛 배열을 펼쳐 새 배열을 만듭니다. 참조가 달라지므로 React가 다시 그립니다.
  const add = () => setToppings((before) => [...before, '휘핑']);

  return (
    <div className="row">
      <button type="button" className="btn" onClick={add}>
        휘핑 추가
      </button>
      <span>{toppings.join(', ')}</span>
    </div>
  );
}
