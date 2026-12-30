import type { Memo } from '@react-lab/shared';
import { queryOptions } from '@tanstack/react-query';
import { api } from '@/shared/api/client';

/** 이름표와 가져오는 방법을 한 묶음으로 두면, 쓰는 곳마다 키를 잘못 적을 일이 없습니다. */
export const memosQuery = queryOptions({
  queryKey: ['memos'],
  queryFn: ({ signal }) => api<Memo[]>('/lab/memos', { signal }),
});
