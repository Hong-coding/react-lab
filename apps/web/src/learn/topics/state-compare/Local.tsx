import { useState } from 'react';
import { addLine, AddButtons, Banner, CartLines, KindCount, kinds, type Line } from './parts';

/** 각자 자기 state를 가집니다. 버튼이 담은 것을 개수와 목록은 알 수 없습니다. */
export default function Local() {
  return (
    <div className="stack" style={{ gap: 8 }}>
      <Buttons />
      <Count />
      <Lines />
      <Banner />
    </div>
  );
}

function Buttons() {
  const [lines, setLines] = useState<Line[]>([]);
  return (
    <>
      <AddButtons onAdd={(name) => setLines(addLine(lines, name))} />
      <small>버튼만 아는 값: {kinds(lines)}종류</small>
    </>
  );
}

function Count() {
  const [lines] = useState<Line[]>([]);
  return <KindCount count={kinds(lines)} />;
}

function Lines() {
  const [lines] = useState<Line[]>([]);
  return <CartLines lines={lines} />;
}
