import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { NotFoundPage } from '@/app/RouteErrorPage';
import { ApiError } from '@/shared/api/client';
import { ErrorView, Loading } from '@/shared/ui/feedback';
import { ProductForm } from './ProductForm';
import { productQuery } from './productQueries';

export function ProductNewPage() {
  return (
    <div className="stack">
      <title>상품 등록 · 한빛 카페</title>
      <h1>상품 등록</h1>
      <ProductForm />
    </div>
  );
}

export function ProductEditPage() {
  const { productId } = useParams();
  const { data, isPending, error, refetch } = useQuery({
    ...productQuery(Number(productId)),
    // 고치는 중에 창을 오갔다고 새로 받아 버전이 바뀌면, 남의 수정을 모르고 덮어쓰게 됩니다.
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  if (isPending) return <Loading />;
  if (error instanceof ApiError && error.status < 500 && error.status > 0) return <NotFoundPage />;
  if (error) return <ErrorView error={error} onRetry={() => void refetch()} />;
  return (
    <div className="stack">
      <title>상품 수정 · 한빛 카페</title>
      <h1>상품 수정</h1>
      {/* key가 바뀌면 폼을 새로 만듭니다. 다른 상품으로 옮겼을 때 앞 상품의 입력이 남지 않습니다. */}
      <ProductForm key={`${data.id}-${data.version}`} product={data} />
    </div>
  );
}
