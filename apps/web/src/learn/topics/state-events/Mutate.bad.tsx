import { useState } from 'react';

export default function Toppings() {
  const [toppings, setToppings] = useState(['시럽']);

  const add = () => {
    // 문제: 같은 배열에 넣고 같은 배열을 다시 넘깁니다. React가 보기에는 바뀐 것이 없습니다.
    // (어긴 규칙: immutability)
    toppings.push('휘핑');
    setToppings(toppings);
  };

  return (
    <div className="row">
      <button type="button" className="btn" onClick={add}>
        휘핑 추가
      </button>
      <span>{toppings.join(', ')}</span>
    </div>
  );
}
