import { MAX_QUANTITY, type Product } from '@react-lab/shared';
import { useQueries } from '@tanstack/react-query';
import { Link } from 'react-router';
import { AppRenderBadge } from '@/devtools/RenderBadge';
import { useCurrentUser } from '@/features/auth/authQueries';
import { productQuery } from '@/features/products/productQueries';
import { ApiError } from '@/shared/api/client';
import { formatWon } from '@/shared/lib/format';
import { Empty, ErrorView, Loading } from '@/shared/ui/feedback';
import { useCartStore, type CartLine } from './cartStore';
import { CheckoutForm } from './CheckoutForm';

export function CartPage() {
  const lines = useCartStore((s) => s.lines);
  const user = useCurrentUser();
  // 무엇을 몇 개 담았는지는 zustand, 그 상품이 지금 얼마인지는 서버 캐시에서 읽어 합칩니다.
  const products = useQueries({ queries: lines.map((l) => productQuery(l.productId)) });

  if (lines.length === 0) {
    return (
      <Empty title="장바구니가 비어 있습니다">
        <title>장바구니 · 한빛 카페</title>
        <Link className="btn btn-primary" to="/products">
          상품 보러 가기
        </Link>
      </Empty>
    );
  }
  if (products.some((p) => p.isPending)) return <Loading label="가격을 확인하는 중입니다" />;

  // 담아 둔 사이 삭제된 상품은 오류 화면이 아니라 "빼 달라"고 안내합니다.
  const failed = products.find((p) => p.error && !isGone(p.error));
  if (failed) {
    return (
      <ErrorView
        error={failed.error}
        onRetry={() => products.forEach((p) => p.isError && void p.refetch())}
      />
    );
  }

  const rows = lines.map((line, i) => ({ line, product: products[i]?.data }));
  // 합계는 계산하면 나오는 값이라 state로 두지 않습니다.
  const total = rows.reduce((sum, r) => sum + (r.product?.price ?? 0) * r.line.quantity, 0);
  const blocked = rows.some((r) => !r.product || r.product.soldOut);

  return (
    <div className="stack">
      <title>장바구니 · 한빛 카페</title>
      <h1>장바구니</h1>
      <AppRenderBadge name="CartPage" watch={{ lines }} />
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>상품</th>
              <th>수량</th>
              <th>금액</th>
              <th>
                <span className="sr-only">빼기</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <CartRow key={r.line.productId} line={r.line} product={r.product} />
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th colSpan={2}>합계</th>
              <td colSpan={2} className="num">
                <strong>{formatWon(total)}</strong>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      {blocked && <p className="notice">지금 살 수 없는 상품을 빼면 주문할 수 있습니다.</p>}
      {user ? (
        <CheckoutForm lines={lines} disabled={blocked} />
      ) : (
        <Link className="btn btn-primary" to="/login?next=/cart">
          로그인하고 주문하기
        </Link>
      )}
    </div>
  );
}

const isGone = (error: Error) => error instanceof ApiError && error.status === 404;

function CartRow({ line, product }: { line: CartLine; product: Product | undefined }) {
  const setQuantity = useCartStore((s) => s.setQuantity);
  const remove = useCartStore((s) => s.remove);
  const name = product?.name ?? '판매가 끝난 상품';
  return (
    <tr>
      <td>
        {name}
        {product?.soldOut && <span className="soft"> (품절)</span>}
      </td>
      <td>
        <input
          className="input"
          style={{ width: 76 }}
          type="number"
          min={1}
          max={MAX_QUANTITY}
          aria-label={`${name} 수량`}
          value={line.quantity}
          onChange={(e) => setQuantity(line.productId, e.target.valueAsNumber)}
        />
      </td>
      <td className="num">{product ? formatWon(product.price * line.quantity) : '-'}</td>
      <td>
        <button
          type="button"
          className="btn"
          aria-label={`${name} 빼기`}
          onClick={() => remove(line.productId)}
        >
          빼기
        </button>
      </td>
    </tr>
  );
}
