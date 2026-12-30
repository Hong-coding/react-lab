import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef, useState } from 'react';

export default function Orders() {
  const [picked, setPicked] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: 4000,
    getScrollElement: () => box.current,
    estimateSize: () => 42,
  });
  return (
    <div className="stack">
      <strong>고른 주문: {picked || '없음'}</strong>
      <div ref={box} style={{ height: 180, overflow: 'auto' }}>
        <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
          {virtualizer.getVirtualItems().map((v) => (
            <div
              key={v.key}
              style={{ position: 'absolute', top: 0, transform: `translateY(${v.start}px)` }}
            >
              <button type="button" className="btn" onClick={() => setPicked(v.index + 1)}>
                {v.index + 1}번 {picked === v.index + 1 && '✓'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
