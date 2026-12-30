import { ORDER_STATUS_LABEL } from '@react-lab/shared';
import { useState } from 'react';
import { useCurrentUser } from '@/features/auth/authQueries';
import { useOrderStream } from '@/features/orders/useOrderStream';
import { api } from '@/shared/api/client';
import { NeedLogin } from '../../ui/helpers';

export default function Demo() {
  return useCurrentUser() ? <Feed /> : <NeedLogin />;
}

function Feed() {
  const [events, setEvents] = useState<string[]>([]);
  useOrderStream(({ type, order }) => {
    const text =
      type === 'order-created'
        ? `새 주문 ${order.orderNo} (${order.firstItemName})`
        : `${order.orderNo} → ${ORDER_STATUS_LABEL[order.status]}`;
    setEvents((before) => [text, ...before].slice(0, 5));
  });

  return (
    <div className="stack">
      {import.meta.env.DEV && (
        <button
          type="button"
          className="btn"
          style={{ justifySelf: 'start' }}
          onClick={() => void api('/dev/simulate-order', { method: 'POST' })}
        >
          다른 단말에서 주문하기
        </button>
      )}
      {events.length === 0 && <p style={{ margin: 0 }}>소식을 기다리는 중입니다.</p>}
      <ul style={{ margin: 0 }}>
        {events.map((text, i) => (
          <li key={events.length - i}>{text}</li>
        ))}
      </ul>
    </div>
  );
}
