import { Link, Outlet } from 'react-router';
import { RouterSandbox } from '../../ui/RouterSandbox';

// 틀을 부모 라우트로 올리면 자식만 바뀝니다.
export default function Demo() {
  return (
    <RouterSandbox
      routes={[
        {
          element: <Frame />,
          children: [
            { path: '/', element: '음료 화면' },
            { path: '/bread', element: '빵 화면' },
          ],
        },
      ]}
    />
  );
}

function Frame() {
  return (
    <div className="stack">
      <div className="row">
        <Link to="/">음료</Link> <Link to="/bread">빵</Link>
        <input aria-label="메모" placeholder="메모" />
      </div>
      <Outlet />
    </div>
  );
}
