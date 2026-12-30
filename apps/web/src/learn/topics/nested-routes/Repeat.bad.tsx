import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { RouterSandbox } from '../../ui/RouterSandbox';

// 문제: 화면마다 틀을 따로 그립니다. 다른 라우트로 옮기면 틀도 새로 만들어져 메모가 지워집니다.
export default function Demo() {
  return (
    <RouterSandbox
      routes={[
        { path: '/', element: <DrinksPage /> },
        { path: '/bread', element: <BreadPage /> },
      ]}
    />
  );
}

function DrinksPage() {
  return <Frame>음료 화면</Frame>;
}
function BreadPage() {
  return <Frame>빵 화면</Frame>;
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="stack">
      <div className="row">
        <Link to="/">음료</Link> <Link to="/bread">빵</Link>
        <input aria-label="메모" placeholder="메모" />
      </div>
      {children}
    </div>
  );
}
