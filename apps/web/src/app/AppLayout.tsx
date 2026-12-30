import { lazy, Suspense } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration, useNavigation } from 'react-router';
import { UserMenu } from '@/features/auth/UserMenu';
import { useCurrentUser } from '@/features/auth/authQueries';
import { CartCount } from '@/features/cart/CartCount';
import { OrderNotifier } from '@/features/orders/OrderNotifier';
import { ThemeSwitch } from '@/features/theme/ThemeSwitch';
import { LabPanel } from '@/devtools/LabPanel';
import { useLabStore } from '@/devtools/labStore';
import { AppRenderBadge } from '@/devtools/RenderBadge';
import styles from './AppLayout.module.css';

// 개발 모드에서만 내려받습니다. 빌드한 결과에는 이 코드가 들어가지 않습니다.
const QueryDevtools = import.meta.env.DEV
  ? lazy(async () => ({
      default: (await import('@tanstack/react-query-devtools')).ReactQueryDevtools,
    }))
  : null;

/** 모든 화면이 함께 쓰는 틀입니다. 화면을 옮겨도 이 부분은 그대로 남고 Outlet 자리만 바뀝니다. */
export function AppLayout() {
  const navigation = useNavigation();
  const user = useCurrentUser();
  const labOpen = useLabStore((s) => s.open);

  return (
    <>
      <a className={styles.skip} href="#main">
        본문으로 건너뛰기
      </a>
      <header className={styles.header}>
        <div className={styles.inner}>
          <Link to="/" className={styles.brand}>
            <img src="/favicon.svg" alt="" width="28" height="28" />
            한빛 카페
          </Link>
          <nav className={styles.nav} aria-label="주 메뉴">
            <NavLink to="/products">상품</NavLink>
            <NavLink to="/cart">
              장바구니 <CartCount />
            </NavLink>
            <NavLink to="/orders">주문</NavLink>
            {user?.role === 'admin' && <NavLink to="/dashboard">대시보드</NavLink>}
            <NavLink to="/learn">학습</NavLink>
          </nav>
          <div className={styles.tools}>
            <ThemeSwitch />
            <UserMenu />
          </div>
        </div>
        {/* 다음 화면의 파일이나 데이터를 받는 동안 위쪽에 얇은 줄을 보여 줍니다. */}
        <div className={styles.progress} data-active={navigation.state !== 'idle'} />
      </header>
      <main id="main" className={styles.main} tabIndex={-1}>
        <AppRenderBadge name="AppLayout" watch={{ 이동상태: navigation.state, user }} />
        <Outlet />
      </main>
      {user && <OrderNotifier />}
      <LabPanel />
      <ScrollRestoration />
      {/* 열지 않았을 때는 화면을 가리지 않게, API 확인 패널을 연 동안에만 버튼을 보여 줍니다. */}
      {QueryDevtools && labOpen && (
        <Suspense fallback={null}>
          <QueryDevtools buttonPosition="bottom-left" />
        </Suspense>
      )}
    </>
  );
}
