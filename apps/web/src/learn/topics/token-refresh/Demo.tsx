import type { CursorPage, OrderSummary, User } from '@react-lab/shared';
import { useState } from 'react';
import { useCurrentUser } from '@/features/auth/authQueries';
import { useLabStore } from '@/devtools/labStore';
import { api } from '@/shared/api/client';
import { NeedLogin } from '../../ui/helpers';

export default function Demo() {
  const user = useCurrentUser();
  const [since, setSince] = useState<number>();
  const [result, setResult] = useState('');
  const logs = useLabStore((s) => s.logs);
  if (!user) return <NeedLogin />;

  const run = async () => {
    setResult('');
    await api('/dev/expire-access', { method: 'POST' });
    setSince(Date.now());
    // 만료된 토큰으로 세 요청을 한꺼번에 보냅니다.
    const [me, orders] = await Promise.all([
      api<User>('/auth/me'),
      api<CursorPage<OrderSummary>>('/orders', { query: { limit: 1 } }),
      api<CursorPage<OrderSummary>>('/orders', { query: { limit: 2 } }),
    ]);
    setResult(`${me.name} 님의 주문을 정상으로 받았습니다(${orders.items[0]?.orderNo}).`);
  };

  const shown = since ? logs.filter((l) => l.startedAt >= since).toReversed() : [];
  return (
    <div className="stack">
      <button
        type="button"
        className="btn"
        style={{ justifySelf: 'start' }}
        onClick={() => void run().catch((e: Error) => setResult(e.message))}
      >
        토큰을 만료시키고 세 요청 보내기
      </button>
      <ol style={{ margin: 0 }}>
        {shown.map((l) => (
          <li key={l.id}>
            {l.method} {l.url} → {l.end?.status ?? '진행 중'}
          </li>
        ))}
      </ol>
      <strong role="status">{result}</strong>
    </div>
  );
}
