import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { NotFoundPage } from '@/app/RouteErrorPage';
import { useCurrentUser } from '@/features/auth/authQueries';
import { AddToCartButton } from '@/features/cart/AddToCartButton';
import { ApiError } from '@/shared/api/client';
import { formatDateTime, formatWon } from '@/shared/lib/format';
import { ErrorView, Loading } from '@/shared/ui/feedback';
import { ConfirmModal } from '@/shared/ui/Modal';
import { showToast } from '@/shared/ui/toast';
import { LikeButton } from './LikeButton';
import { ProductImage } from './ProductImage';
import { productQuery, useDeleteProduct } from './productQueries';

export function ProductDetailPage() {
  // 주소에서 온 값은 항상 문자열이고, 없을 수도 있습니다.
  const { productId } = useParams();
  const { data: product, isPending, error, refetch } = useQuery(productQuery(Number(productId)));
  const user = useCurrentUser();

  if (isPending) return <Loading />;
  // 숫자가 아닌 번호(400)도 "없는 상품"으로 보여 주는 편이 자연스럽습니다.
  if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
    return <NotFoundPage />;
  }
  if (error) return <ErrorView error={error} onRetry={() => void refetch()} />;

  return (
    <article className="stack">
      <title>{`${product.name} · 한빛 카페`}</title>
      <Link to="/products">상품 목록</Link>
      <div className="row" style={{ alignItems: 'flex-start', gap: 28 }}>
        <div style={{ flex: '1 1 280px', maxWidth: 420 }}>
          <ProductImage product={product} large />
        </div>
        <div className="stack" style={{ flex: '1 1 280px' }}>
          <div>
            <span className="soft">{product.categoryName}</span>
            <h1>{product.name}</h1>
          </div>
          <strong className="num" style={{ fontSize: '1.3rem' }}>
            {formatWon(product.price)}
          </strong>
          <p style={{ margin: 0 }}>{product.description || '설명이 없습니다.'}</p>
          <div className="row">
            <AddToCartButton product={product} />
            <LikeButton product={product} />
          </div>
          <small className="soft">
            {formatDateTime(product.updatedAt)}에 고침 · {product.version}번째 버전
          </small>
          {user?.role === 'admin' && <AdminActions id={product.id} name={product.name} />}
        </div>
      </div>
    </article>
  );
}

function AdminActions({ id, name }: { id: number; name: string }) {
  const [confirming, setConfirming] = useState(false);
  const remove = useDeleteProduct();
  const navigate = useNavigate();

  return (
    <div className="row">
      <Link className="btn" to={`/products/${id}/edit`}>
        수정
      </Link>
      <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>
        삭제
      </button>
      {confirming && (
        <ConfirmModal
          title="상품을 삭제할까요?"
          message={`${name}이(가) 목록에서 사라집니다. 지난 주문 내역은 그대로 남습니다.`}
          confirmLabel="삭제"
          busy={remove.isPending}
          onCancel={() => setConfirming(false)}
          onConfirm={() =>
            remove.mutate(id, {
              onSuccess: () => {
                showToast(`${name}을(를) 삭제했습니다.`);
                void navigate('/products', { replace: true });
              },
              onError: (error) => showToast(error.message, 'error'),
            })
          }
        />
      )}
    </div>
  );
}
