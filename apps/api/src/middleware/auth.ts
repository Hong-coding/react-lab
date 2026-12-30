import type { Role, User } from '@react-lab/shared';
import type { Request, RequestHandler } from 'express';
import { forbidden, unauthenticated } from '../lib/errors';
import type { AuthService } from '../services/authService';

export const ACCESS_COOKIE = 'lab_access';
export const REFRESH_COOKIE = 'lab_refresh';

declare module 'express-serve-static-core' {
  interface Request {
    user?: User;
  }
}

/** 로그인했으면 누구인지 붙여 두고, 아니어도 통과시킵니다. 막는 일은 requireRole이 합니다. */
export function attachUser(auth: AuthService): RequestHandler {
  return (req, _res, next) => {
    const token: unknown = req.cookies[ACCESS_COOKIE];
    if (typeof token === 'string') req.user = auth.findUserByAccessToken(token);
    next();
  };
}

/** 역할을 적지 않으면 로그인만 확인합니다. 401은 "누구인지 모름", 403은 "알지만 권한 없음"입니다. */
export function requireRole(...roles: Role[]): RequestHandler {
  return (req, _res, next) => {
    const user = currentUser(req);
    if (roles.length > 0 && !roles.includes(user.role)) throw forbidden();
    next();
  };
}

export function currentUser(req: Request): User {
  if (!req.user) throw unauthenticated();
  return req.user;
}
