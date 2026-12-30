import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react';
import { addLine, AddButtons, Banner, CartLines, KindCount, kinds, type Line } from './parts';

const CartContext = createContext<{ lines: Line[]; add: (name: string) => void } | null>(null);

function useCart() {
  const cart = use(CartContext);
  if (!cart) throw new Error('CartProvider 안에서만 쓸 수 있습니다.');
  return cart;
}

function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const add = useCallback((name: string) => setLines((before) => addLine(before, name)), []);
  const value = useMemo(() => ({ lines, add }), [lines, add]);
  // children은 바깥에서 만들어 넘겨받은 것이라, 여기가 다시 그려져도 배너는 그려지지 않습니다.
  return <CartContext value={value}>{children}</CartContext>;
}

export default function WithContext() {
  return (
    <CartProvider>
      <div className="stack" style={{ gap: 8 }}>
        <Buttons />
        <Count />
        <Lines />
        <Banner />
      </div>
    </CartProvider>
  );
}

// add만 쓰는데도 lines가 바뀌면 다시 그려집니다. Context는 일부만 구독할 수 없습니다.
function Buttons() {
  return <AddButtons onAdd={useCart().add} />;
}
function Count() {
  return <KindCount count={kinds(useCart().lines)} />;
}
function Lines() {
  return <CartLines lines={useCart().lines} />;
}
