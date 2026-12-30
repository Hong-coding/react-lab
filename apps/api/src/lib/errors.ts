import type { ApiErrorCode } from '@react-lab/shared';

/** 서비스가 던지면 errorHandler가 이 정보로 응답을 만듭니다. 서비스는 HTTP를 몰라도 됩니다. */
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}

export const notFound = (what: string) =>
  new AppError(404, 'NOT_FOUND', `${what} 정보를 찾을 수 없습니다.`);
export const conflict = (message: string) => new AppError(409, 'CONFLICT', message);
export const unauthenticated = (message = '로그인이 필요합니다.') =>
  new AppError(401, 'UNAUTHENTICATED', message);
export const forbidden = (message = '이 작업을 할 권한이 없습니다.') =>
  new AppError(403, 'FORBIDDEN', message);
