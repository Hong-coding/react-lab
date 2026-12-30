import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { RouterProvider } from 'react-router/dom';
import { currentUserQuery } from '@/features/auth/authQueries';
import { ThemeProvider } from '@/features/theme/ThemeProvider';
import { configureApi } from '@/shared/api/client';
import { createQueryClient } from '@/shared/api/queryClient';
import { Toaster } from '@/shared/ui/Toaster';
import { createAppRouter } from './router';

/** 앱 전체가 함께 쓰는 것들을 바깥에서 안쪽 순서로 감쌉니다. */
export function App() {
  // useState에 함수를 넘기면 처음 한 번만 만듭니다. 그냥 변수로 두면 다시 그릴 때마다 캐시가 비워집니다.
  const [queryClient] = useState(createQueryClient);
  const [router] = useState(createAppRouter);

  useEffect(() => {
    // 갱신까지 실패하면 로그인 정보를 비웁니다. 보호된 화면은 알아서 로그인으로 갑니다.
    configureApi({
      sessionLost: () => queryClient.setQueryData(currentUserQuery.queryKey, null),
    });
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <RouterProvider router={router} />
        <Toaster />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
