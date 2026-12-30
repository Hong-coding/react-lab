import type { LoginInput, User } from '@react-lab/shared';
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/client';

/**
 * 로그인한 사용자도 서버가 가진 정보이므로 서버 상태로 다룹니다.
 * 토큰은 httpOnly 쿠키라 자바스크립트가 볼 수 없고, "누구인지"만 서버에 물어봅니다.
 */
export const currentUserQuery = queryOptions({
  queryKey: ['auth', 'me'],
  // 로그인한 적이 없으면 서버는 내용 없이(204) 답합니다. 쿼리의 값은 undefined일 수 없어 null로 바꿉니다.
  queryFn: async ({ signal }) => (await api<User | undefined>('/auth/me', { signal })) ?? null,
  staleTime: 5 * 60_000,
});

export function useCurrentUser(): User | null {
  return useQuery(currentUserQuery).data ?? null;
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => api<User>('/auth/login', { method: 'POST', body: input }),
    onSuccess: (user) => {
      queryClient.setQueryData(currentUserQuery.queryKey, user);
      // 즐겨찾기처럼 사람마다 다른 값이 섞인 목록을 새로 받습니다.
      return queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api<void>('/auth/logout', { method: 'POST' }),
    onSuccess: () => {
      queryClient.setQueryData(currentUserQuery.queryKey, null);
      // 다음 사람이 앞사람의 주문과 매출을 캐시로 보는 일이 없게 지웁니다.
      queryClient.removeQueries({ queryKey: ['orders'] });
      queryClient.removeQueries({ queryKey: ['dashboard'] });
      return queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}
