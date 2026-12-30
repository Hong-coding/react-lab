import { z } from 'zod';
import type { LoginInput, Role } from './api';

// satisfies: 이 스키마를 통과한 값이 서버가 받는 타입과 맞는지 컴파일할 때 확인합니다.
export const loginSchema = z.object({
  email: z.email('이메일 형식이 아닙니다.').max(100, '100자까지 쓸 수 있습니다.'),
  password: z.string().min(1, '비밀번호를 입력해 주세요.').max(72, '72자까지 쓸 수 있습니다.'),
}) satisfies z.ZodType<LoginInput>;

export const ROLE_LABEL: Record<Role, string> = { staff: '직원', admin: '관리자' };
