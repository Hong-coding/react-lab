import { NavLink, Outlet, type RouteObject } from 'react-router';
import { RouterSandbox } from '../../ui/RouterSandbox';

const routes: RouteObject[] = [
  {
    path: '/shop',
    element: <ShopLayout />,
    children: [
      { index: true, element: <p>어서 오세요. 메뉴를 골라 주세요.</p> },
      { path: 'drinks', element: <p>아메리카노, 카페라떼</p> },
      { path: 'bread', element: <p>소금빵, 크루아상</p> },
    ],
  },
  { path: '*', element: <NavLink to="/shop">가게로 가기</NavLink> },
];

export default function Demo() {
  return <RouterSandbox routes={routes} start="/shop" />;
}

/** 메뉴를 옮겨도 이 틀은 다시 만들어지지 않습니다. 메모에 적은 글자가 그대로 남습니다. */
function ShopLayout() {
  return (
    <div className="stack">
      <nav className="row" aria-label="가게 메뉴">
        <NavLink className="btn" to="/shop" end>
          처음
        </NavLink>
        <NavLink className="btn" to="/shop/drinks">
          음료
        </NavLink>
        <NavLink className="btn" to="/shop/bread">
          빵
        </NavLink>
      </nav>
      <input className="input" aria-label="메모" placeholder="메모를 적고 메뉴를 옮겨 보세요" />
      <div className="card">
        <Outlet />
      </div>
    </div>
  );
}
