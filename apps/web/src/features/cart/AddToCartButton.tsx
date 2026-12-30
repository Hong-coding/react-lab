import type { Product } from '@react-lab/shared';
import { showToast } from '@/shared/ui/toast';
import { useCartStore } from './cartStore';

export function AddToCartButton({ product }: { product: Product }) {
  // 함수만 꺼냅니다. 함수는 바뀌지 않으므로 장바구니가 변해도 이 버튼은 다시 그려지지 않습니다.
  const add = useCartStore((s) => s.add);
  return (
    <button
      type="button"
      className="btn btn-primary"
      disabled={product.soldOut}
      aria-label={product.soldOut ? `${product.name} 품절` : `${product.name} 담기`}
      onClick={() => {
        add(product.id);
        showToast(`${product.name}을(를) 담았습니다.`);
      }}
    >
      {product.soldOut ? '품절' : '담기'}
    </button>
  );
}
