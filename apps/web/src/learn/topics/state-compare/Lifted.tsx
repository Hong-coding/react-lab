import { useState } from 'react';
import { addLine, AddButtons, Banner, CartLines, KindCount, kinds, type Line } from './parts';

/** 공통 부모가 값을 쥐고 props로 나눠 줍니다. 부모가 그려지므로 배너까지 함께 그려집니다. */
export default function Lifted() {
  const [lines, setLines] = useState<Line[]>([]);
  return (
    <div className="stack" style={{ gap: 8 }}>
      <AddButtons onAdd={(name) => setLines(addLine(lines, name))} />
      <KindCount count={kinds(lines)} />
      <CartLines lines={lines} />
      <Banner />
    </div>
  );
}
