import type { Role } from '@react-lab/shared';
import { useQuery } from '@tanstack/react-query';
import { Link, Navigate, Outlet, useLocation } from 'react-router';
import { Empty, ErrorView, Loading } from '@/shared/ui/feedback';
import { currentUserQuery } from './authQueries';

/**
 * 안쪽 라우트를 보여 줄지 정하는 문지기입니다.
 * 이 검사는 편의를 위한 것이고, 진짜 보안은 서버의 SecurityConfig가 맡습니다.
 * 화면 코드는 누구나 고쳐 실행할 수 있기 때문입니다.
 */
export function RequireAuth({ role }: { role?: Role }) {
  const location = useLocation();
  const { data: user, isPending, isError, error, refetch } = useQuery(currentUserQuery);

  // 아직 모르는 상태에서 로그인으로 보내면, 로그인한 사람도 새로고침할 때마다 튕깁니다.
  if (isPending) return <Loading />;
  if (isError) return <ErrorView error={error} onRetry={() => void refetch()} />;
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    // replace가 없으면 뒤로 가기를 눌렀을 때 다시 이 화면으로 와서 빠져나갈 수 없습니다.
    return <Navigate to={`/login?next=${next}`} replace />;
  }
  if (role && user.role !== role) {
    return (
      <Empty title="관리자만 볼 수 있는 화면입니다">
        <span>{user.name} 님은 직원 계정으로 로그인했습니다.</span>
        <Link className="btn" to="/products">
          상품 목록으로
        </Link>
      </Empty>
    );
  }
  return <Outlet />;
}
