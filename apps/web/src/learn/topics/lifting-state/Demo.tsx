import { useState } from 'react';
import { formatWon } from '@/shared/lib/format';

interface Item {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

export default function Demo() {
  // 두 자식이 함께 쓰는 값이라 공통 부모인 여기에 둡니다.
  const [items, setItems] = useState<Item[]>([
    { id: 1, name: '아메리카노', price: 4000, quantity: 1 },
    { id: 2, name: '소금빵', price: 3500, quantity: 0 },
  ]);

  const change = (id: number, quantity: number) =>
    setItems((before) => before.map((i) => (i.id === id ? { ...i, quantity } : i)));

  return (
    <div className="stack">
      {items.map((item) => (
        <QuantityRow key={item.id} item={item} onChange={(q) => change(item.id, q)} />
      ))}
      <Total items={items} />
    </div>
  );
}

/** 스스로 수량을 기억하지 않습니다. 보여 주고, 눌리면 부모에게 부탁합니다. */
function QuantityRow({ item, onChange }: { item: Item; onChange: (quantity: number) => void }) {
  return (
    <div className="row">
      <span style={{ width: 90 }}>{item.name}</span>
      <button
        type="button"
        className="btn"
        aria-label={`${item.name} 하나 빼기`}
        disabled={item.quantity === 0}
        onClick={() => onChange(item.quantity - 1)}
      >
        −
      </button>
      <span className="num">{item.quantity}</span>
      <button
        type="button"
        className="btn"
        aria-label={`${item.name} 하나 더하기`}
        onClick={() => onChange(item.quantity + 1)}
      >
        +
      </button>
    </div>
  );
}

function Total({ items }: { items: Item[] }) {
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  return <strong className="num">합계 {formatWon(total)}</strong>;
}
