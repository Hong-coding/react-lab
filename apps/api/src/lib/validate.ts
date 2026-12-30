import type { z } from 'zod';
import { AppError } from './errors';

/**
 * 화면이 이미 검사했더라도 서버에서 다시 검사합니다.
 * 주소만 알면 화면 없이도 요청을 보낼 수 있기 때문입니다.
 */
export function parse<T extends z.ZodType>(schema: T, value: unknown): z.infer<T> {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    // 한 칸에 오류가 여러 개면 첫 번째만 보여 줍니다.
    fields[issue.path.join('.') || '_'] ??= issue.message;
  }
  throw new AppError(400, 'VALIDATION', '입력한 내용을 확인해 주세요.', fields);
}

export function parseId(value: unknown): number {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new AppError(400, 'VALIDATION', '번호가 올바르지 않습니다.');
  }
  return id;
}
