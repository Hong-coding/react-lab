import { memo, useState, useTransition } from 'react';
import { burn } from '../../ui/helpers';

const TABS = ['소개', '기록(느림)', '문의'] as const;
type Tab = (typeof TABS)[number];

export default function Tabs() {
  const [tab, setTab] = useState<Tab>('소개');
  const [isPending, startTransition] = useTransition();

  return (
    <div className="stack">
      <div className="row" role="group" aria-label="탭">
        {TABS.map((name) => (
          <button
            key={name}
            type="button"
            className="btn"
            aria-pressed={tab === name}
            // 느린 탭을 그리는 도중에 다른 탭을 눌러도 바로 반응합니다.
            onClick={() => startTransition(() => setTab(name))}
          >
            {name}
          </button>
        ))}
        {isPending && <span role="status">여는 중</span>}
      </div>
      {tab === '기록(느림)' ? <History /> : <p style={{ margin: 0 }}>{tab} 내용입니다.</p>}
    </div>
  );
}

const History = memo(function History() {
  return (
    <ul style={{ height: 120, overflow: 'auto', margin: 0 }}>
      {Array.from({ length: 400 }, (_, i) => (
        <HistoryRow key={i} no={i + 1} />
      ))}
    </ul>
  );
});

function HistoryRow({ no }: { no: number }) {
  burn(2);
  return <li>{no}번째 기록</li>;
}
