import { createContext, use, useState, type ReactNode } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router';
import { RouterSandbox } from '../../ui/RouterSandbox';

const AuthContext = createContext<{ name: string | null; setName: (n: string | null) => void }>({
  name: null,
  setName: () => undefined,
});

export default function Demo() {
  return (
    <RouterSandbox
      routes={[
        {
          element: (
            <AuthProvider>
              <Frame />
            </AuthProvider>
          ),
          children: [
            { path: '/', element: <p>누구나 보는 화면입니다.</p> },
            { path: '/login', element: <Login /> },
            {
              // 이 안에 넣은 화면은 모두 로그인해야 볼 수 있습니다.
              element: <RequireLogin />,
              children: [
                { path: '/orders', element: <p>주문 목록입니다.</p> },
                { path: '/coupons', element: <p>쿠폰함입니다.</p> },
              ],
            },
          ],
        },
      ]}
    />
  );
}

function RequireLogin() {
  const { name } = use(AuthContext);
  const location = useLocation();
  if (!name) {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  }
  return <Outlet />;
}

function Login() {
  const { setName } = use(AuthContext);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  return (
    <button
      type="button"
      className="btn btn-primary"
      onClick={() => {
        setName('하늘');
        // 연습용이라 확인을 생략했습니다. 실제 코드에서는 safeNext로 걸러야 합니다.
        void navigate(params.get('next') ?? '/', { replace: true });
      }}
    >
      하늘 님으로 로그인
    </button>
  );
}

function AuthProvider({ children }: { children: ReactNode }) {
  const [name, setName] = useState<string | null>(null);
  return <AuthContext value={{ name, setName }}>{children}</AuthContext>;
}

function Frame() {
  const { name, setName } = use(AuthContext);
  return (
    <div className="stack">
      <div className="row">
        <Link to="/">처음</Link>
        <Link to="/orders">주문</Link>
        <Link to="/coupons">쿠폰</Link>
        {name && (
          <button type="button" className="btn" onClick={() => setName(null)}>
            {name} 님 로그아웃
          </button>
        )}
      </div>
      <Outlet />
    </div>
  );
}
