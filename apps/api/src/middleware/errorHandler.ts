import type { ApiErrorBody } from '@react-lab/shared';
import type { ErrorRequestHandler } from 'express';
import { MulterError } from 'multer';
import { AppError } from '../lib/errors';

/** 모든 오류가 여기로 모입니다. Express 5는 async 라우트에서 던진 오류도 자동으로 보내 줍니다. */
export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  // 이미 응답을 보내기 시작했다면(SSE 등) 상태 코드를 바꿀 수 없어 Express에 맡깁니다.
  if (res.headersSent) return next(error);
  const appError = toAppError(error);
  if (appError.status === 500) console.error(error);
  const body: ApiErrorBody = {
    error: { code: appError.code, message: appError.message, fields: appError.fields },
  };
  res.status(appError.status).json(body);
};

function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof MulterError) {
    const message =
      error.code === 'LIMIT_FILE_SIZE'
        ? '이미지는 2MB까지 올릴 수 있습니다.'
        : '파일을 읽지 못했습니다.';
    return new AppError(400, 'VALIDATION', message);
  }
  // express.json()이 던지는 오류입니다. 잘못된 JSON이면 400, 너무 크면 413입니다.
  if (error instanceof Error && 'status' in error && typeof error.status === 'number') {
    if (error.status >= 400 && error.status < 500) {
      return new AppError(error.status, 'VALIDATION', '요청 내용을 읽지 못했습니다.');
    }
  }
  // 원인은 서버 로그에만 남깁니다. SQL이나 파일 경로를 화면에 보여 주면 공격의 단서가 됩니다.
  return new AppError(500, 'INTERNAL', '서버에서 문제가 생겼습니다. 잠시 뒤 다시 시도해 주세요.');
}
