import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef } from 'react';
import { formatWon } from '@/shared/lib/format';

const ROWS = Array.from({ length: 10_000 }, (_, i) => ({
  no: i + 1,
  total: 4000 + ((i * 37) % 60) * 100,
}));
const ROW_HEIGHT = 36;

export default function Demo() {
  const box = useRef<HTMLDivElement>(null);
  // 이 훅은 부를 때마다 내용이 바뀌는 객체를 돌려줘 React Compiler가 최적화할 수 없습니다.
  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: ROWS.length,
    getScrollElement: () => box.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 5,
  });
  const visible = virtualizer.getVirtualItems();

  return (
    <div className="stack">
      <strong className="num" role="status">
        전체 {ROWS.length.toLocaleString()}줄 중 {visible.length}줄만 그렸습니다
      </strong>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <div ref={box} style={{ height: 260, overflow: 'auto' }} tabIndex={0} role="list">
        <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
          {visible.map((v) => {
            const row = ROWS[v.index];
            return (
              <div
                key={v.key}
                role="listitem"
                aria-setsize={ROWS.length}
                aria-posinset={v.index + 1}
                className="num row"
                style={{
                  position: 'absolute',
                  inset: '0 0 auto 0',
                  height: ROW_HEIGHT,
                  transform: `translateY(${v.start}px)`,
                }}
              >
                {row?.no}번 주문 {formatWon(row?.total ?? 0)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
