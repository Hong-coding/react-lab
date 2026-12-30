import { create } from 'zustand';
import { addLine, AddButtons, Banner, CartLines, KindCount, kinds, type Line } from './parts';

interface CartState {
  lines: Line[];
  add: (name: string) => void;
}

// Provider가 없습니다. 스토어는 React 바깥에 있고, 필요한 곳에서 바로 씁니다.
const useCart = create<CartState>((set) => ({
  lines: [],
  add: (name) => set((s) => ({ lines: addLine(s.lines, name) })),
}));

export default function WithZustand() {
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
  return <AddButtons onAdd={useCart((s) => s.add)} />;
}
// 종류 수만 골라 보므로, 이미 담긴 상품의 수량이 늘 때는 다시 그려지지 않습니다.
function Count() {
  return <KindCount count={useCart((s) => kinds(s.lines))} />;
}
function Lines() {
  return <CartLines lines={useCart((s) => s.lines)} />;
}
