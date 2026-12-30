import { z } from 'zod';

/** 학습 화면이 로그인 없이 저장·수정·삭제를 연습하는 작은 자원입니다. */
export interface Memo {
  id: number;
  text: string;
  done: boolean;
  createdAt: string;
}

export const memoInputSchema = z.object({
  text: z.string().trim().min(1, '내용을 입력해 주세요.').max(60, '60자까지 쓸 수 있습니다.'),
});
export type MemoInput = z.infer<typeof memoInputSchema>;

export const memoPatchSchema = z
  .object({ text: memoInputSchema.shape.text.optional(), done: z.boolean().optional() })
  .refine((v) => v.text !== undefined || v.done !== undefined, '바꿀 값이 없습니다.');
export type MemoPatch = z.infer<typeof memoPatchSchema>;
