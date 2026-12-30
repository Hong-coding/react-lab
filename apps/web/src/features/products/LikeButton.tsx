import type { Product } from '@react-lab/shared';
import { useCurrentUser } from '@/features/auth/authQueries';
import { useToggleLike } from './productQueries';

export function LikeButton({ product }: { product: Product }) {
  const user = useCurrentUser();
  const toggle = useToggleLike();
  if (!user) return null;
  return (
    <button
      type="button"
      className="btn"
      // 색만으로 켜짐을 나타내지 않습니다. aria-pressed는 낭독기에, 채운 하트는 눈에 알려 줍니다.
      aria-pressed={product.liked}
      aria-label={`${product.name} 즐겨찾기`}
      onClick={() => toggle.mutate(product)}
    >
      {product.liked ? '♥' : '♡'}
    </button>
  );
}
