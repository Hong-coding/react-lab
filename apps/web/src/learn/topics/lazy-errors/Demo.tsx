import { Link, Outlet, useNavigation, useRouteError, type RouteObject } from 'react-router';
import { wait } from '../../ui/helpers';
import { RouterSandbox } from '../../ui/RouterSandbox';

const routes: RouteObject[] = [
  {
    element: <Frame />,
    children: [
      { path: '/', element: <p style={{ margin: 0 }}>처음 화면입니다.</p> },
      {
        path: '/stats',
        lazy: async () => {
          await wait(1200); // 느린 인터넷처럼 보이게 합니다. 실제 코드에는 import만 있습니다.
          return { Component: (await import('./StatsPage')).default };
        },
      },
      // 오류 화면을 자식에 두어, 고장 나도 위의 메뉴는 남습니다.
      { path: '/broken', element: <Broken />, errorElement: <Problem /> },
    ],
  },
];

export default function Demo() {
  return <RouterSandbox routes={routes} />;
}

function Frame() {
  const navigation = useNavigation();
  return (
    <div className="stack">
      <div className="row">
        <Link to="/">처음</Link>
        <Link to="/stats">통계(따로 내려받음)</Link>
        <Link to="/broken">고장 난 화면</Link>
        {navigation.state === 'loading' && <span role="status">내려받는 중</span>}
      </div>
      <Outlet />
    </div>
  );
}

function Broken(): never {
  throw new Error('계산하다가 문제가 생겼습니다.');
}

function Problem() {
  const error = useRouteError();
  return (
    <p className="notice notice-error" style={{ margin: 0 }} role="alert">
      이 화면만 열지 못했습니다: {error instanceof Error ? error.message : '알 수 없는 오류'}
    </p>
  );
}
