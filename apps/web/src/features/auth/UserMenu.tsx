import { ROLE_LABEL } from '@react-lab/shared';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { currentUserQuery, useLogout } from './authQueries';

export function UserMenu() {
  const { data: user, isPending } = useQuery(currentUserQuery);
  const logout = useLogout();

  // 확인되기 전에 "로그인"을 보여 주면, 로그인한 사람에게 버튼이 잠깐 나타났다 사라집니다.
  if (isPending) return null;
  if (!user) {
    return (
      <Link className="btn" to="/login">
        로그인
      </Link>
    );
  }
  return (
    <>
      <span className="soft user-name" style={{ whiteSpace: 'nowrap' }}>
        {user.name} · {ROLE_LABEL[user.role]}
      </span>
      <button
        type="button"
        className="btn"
        onClick={() => logout.mutate()}
        disabled={logout.isPending}
        style={{ whiteSpace: 'nowrap' }}
      >
        로그아웃
      </button>
    </>
  );
}
