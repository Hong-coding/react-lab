import { QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { createMemoryRouter, type RouteObject } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import styles from './ui.module.css';

/**
 * 예제 전용 작은 브라우저입니다. 진짜 주소창 대신 메모리에 주소를 두므로 앱의 화면은 그대로 있습니다.
 *
 * 라우터 안에 라우터를 넣을 수 없어 createRoot로 별도의 React 화면을 만듭니다.
 * 별도 화면에는 바깥의 Context가 이어지지 않으므로, 필요한 QueryClient를 직접 넘겨 줍니다.
 */
export function RouterSandbox({ routes, start = '/' }: { routes: RouteObject[]; start?: string }) {
  const queryClient = useQueryClient();
  const [router] = useState(() => createMemoryRouter(routes, { initialEntries: [start] }));
  const container = useRef<HTMLDivElement>(null);
  const location = useSyncExternalStore(router.subscribe, () => router.state.location);

  useEffect(() => {
    if (!container.current) return;
    // 매번 새 상자를 만듭니다. StrictMode가 effect를 두 번 실행해도 서로 겹치지 않습니다.
    const box = document.createElement('div');
    container.current.append(box);
    const root = createRoot(box);
    root.render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    );
    return () => {
      // 바깥 화면을 그리는 도중에 안쪽을 지우면 React가 경고하므로 한 박자 늦춥니다.
      window.setTimeout(() => {
        root.unmount();
        box.remove();
      });
    };
  }, [router, queryClient]);

  return (
    <div className={styles.browser}>
      <div className={styles.address}>
        <button type="button" aria-label="예제 뒤로 가기" onClick={() => void router.navigate(-1)}>
          ←
        </button>
        <button type="button" aria-label="예제 앞으로 가기" onClick={() => void router.navigate(1)}>
          →
        </button>
        <output aria-label="예제 주소">{decodeURI(location.pathname + location.search)}</output>
      </div>
      <div ref={container} className={styles.page} />
    </div>
  );
}
