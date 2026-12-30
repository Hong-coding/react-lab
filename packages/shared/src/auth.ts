import { z } from 'zod';

export const loginSchema = z.object({
  email: z.email('이메일 형식이 아닙니다.').max(100),
  password: z.string().min(1, '비밀번호를 입력해 주세요.').max(100),
});
export type LoginInput = z.infer<typeof loginSchema>;

export type Role = 'staff' | 'admin';

export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
}

export const ROLE_LABEL: Record<Role, string> = { staff: '직원', admin: '관리자' };
