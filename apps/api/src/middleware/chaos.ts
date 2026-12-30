import { setTimeout as sleep } from 'node:timers/promises';
import type { RequestHandler } from 'express';
import { AppError } from '../lib/errors';

const MAX_DELAY_MS = 10_000;

/**
 * 로딩·재시도·롤백을 눈으로 보려고 일부러 느리게 하거나 실패시킵니다. 개발 모드에서만 연결합니다.
 * 처리하기 "전에" 실패시키므로 DB에는 아무것도 남지 않습니다.
 */
export const chaos: RequestHandler = async (req, _res, next) => {
  const delay = Number(req.get('x-lab-delay') ?? 0);
  if (delay > 0) await sleep(Math.min(delay, MAX_DELAY_MS));
  const failRate = Number(req.get('x-lab-fail-rate') ?? 0);
  if (failRate > 0 && Math.random() < failRate) {
    throw new AppError(503, 'LAB_FAILURE', '학습용으로 일부러 낸 오류입니다.');
  }
  next();
};
