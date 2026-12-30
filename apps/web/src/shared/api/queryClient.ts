import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './client';

/** 잘못된 요청(4xx)은 다시 보내도 결과가 같습니다. 서버나 네트워크 문제만 두 번 더 해 봅니다. */
export function shouldRetry(failureCount: number, error: Error): boolean {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
  return failureCount < 2;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // 30초 안에 다시 찾으면 요청 없이 캐시를 씁니다. 기본값 0이면 화면을 옮길 때마다 부릅니다.
        staleTime: 30_000,
        retry: shouldRetry,
      },
    },
  });
}
