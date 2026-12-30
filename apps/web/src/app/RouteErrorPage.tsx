import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { Empty, ErrorView } from '@/shared/ui/feedback';

export function NotFoundPage() {
  return (
    <Empty title="없는 화면입니다">
      <title>없는 화면 · 한빛 카페</title>
      <span>주소가 바뀌었거나 잘못 입력됐을 수 있습니다.</span>
      <Link className="btn" to="/">
        처음 화면으로
      </Link>
    </Empty>
  );
}

/** 화면 파일을 못 내려받았거나, 그리다 오류가 났거나, loader가 실패하면 여기로 옵니다. */
export function RouteErrorPage() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />;
  return <ErrorView error={error} onRetry={() => window.location.reload()} />;
}
