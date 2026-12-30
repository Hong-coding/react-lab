import type { RequestHandler } from 'express';
import { forbidden } from '../lib/errors';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * 쿠키는 브라우저가 알아서 붙이므로, 다른 사이트가 우리 API로 몰래 요청을 보낼 수 있습니다(CSRF).
 * 값을 바꾸는 요청은 Origin이 우리 화면인지 확인합니다.
 * Origin이 없는 요청(curl, 테스트)은 브라우저가 아니므로 이 공격과 상관이 없습니다.
 */
export function originGuard(allowed: string[]): RequestHandler {
  return (req, _res, next) => {
    const origin = req.get('origin');
    if (!origin || SAFE_METHODS.has(req.method)) return next();
    if (allowed.includes(origin) || sameHost(origin, req.get('host'))) return next();
    throw forbidden('허용되지 않은 주소에서 보낸 요청입니다.');
  };
}

/** 허용한 주소에만 CORS 응답 헤더를 붙입니다. `*`는 쿠키와 함께 쓸 수도 없고 써서도 안 됩니다. */
export function corsFor(allowed: string[]): RequestHandler {
  return (req, res, next) => {
    const origin = req.get('origin');
    if (!origin || !allowed.includes(origin)) return next();
    res.set({
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Credentials': 'true',
      Vary: 'Origin',
    });
    if (req.method !== 'OPTIONS') return next();
    res.set({
      'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE',
      'Access-Control-Allow-Headers': 'Content-Type,X-Lab-Delay,X-Lab-Fail-Rate',
    });
    res.sendStatus(204);
  };
}

function sameHost(origin: string, host: string | undefined): boolean {
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
