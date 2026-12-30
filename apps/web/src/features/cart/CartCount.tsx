import { selectCount, useCartStore } from './cartStore';

export function CartCount() {
  const count = useCartStore(selectCount);
  return count > 0 ? <span className="num">({count})</span> : null;
}
