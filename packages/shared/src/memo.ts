import { z } from 'zod';
import type { MemoInput } from './api';

export const memoInputSchema = z.object({
  text: z.string().trim().min(1, '내용을 입력해 주세요.').max(60, '60자까지 쓸 수 있습니다.'),
}) satisfies z.ZodType<MemoInput>;
