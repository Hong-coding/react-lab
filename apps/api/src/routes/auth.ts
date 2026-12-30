import { loginSchema } from '@react-lab/shared';
import { Router, type CookieOptions, type Response } from 'express';
import type { Config } from '../config';
import { parse } from '../lib/validate';
import { ACCESS_COOKIE, REFRESH_COOKIE, currentUser } from '../middleware/auth';
import type { AuthService, IssuedTokens } from '../services/authService';

export function authRoutes(auth: AuthService, config: Config): Router {
  const router = Router();
  // httpOnly: 자바스크립트가 읽을 수 없음. sameSite lax: 다른 사이트의 POST에는 붙지 않음.
  const base: CookieOptions = {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.secureCookie,
  };
  // 갱신 토큰은 쓰이는 주소에만 보냅니다. 오가는 횟수가 적을수록 새어 나갈 기회도 줄어듭니다.
  const refreshPath = '/api/auth';

  const setTokens = (res: Response, tokens: IssuedTokens) => {
    const maxAge = config.refreshTtlSeconds * 1000;
    // 접근 토큰의 만료는 서버가 판단합니다. 쿠키까지 지워지면 "만료"와 "로그인 안 함"을 구분할 수 없습니다.
    res.cookie(ACCESS_COOKIE, tokens.accessToken, { ...base, path: '/api', maxAge });
    res.cookie(REFRESH_COOKIE, tokens.refreshToken, { ...base, path: refreshPath, maxAge });
  };

  const clearTokens = (res: Response) => {
    res.clearCookie(ACCESS_COOKIE, { ...base, path: '/api' });
    res.clearCookie(REFRESH_COOKIE, { ...base, path: refreshPath });
  };

  router.post('/login', async (req, res) => {
    const input = parse(loginSchema, req.body);
    const { user, tokens } = await auth.login(input, req.ip ?? '');
    setTokens(res, tokens);
    res.json(user);
  });

  router.post('/refresh', (req, res) => {
    try {
      setTokens(res, auth.refresh(readToken(req.cookies[REFRESH_COOKIE])));
    } catch (error) {
      // 더는 쓸 수 없는 쿠키를 지웁니다. 남겨 두면 다음 방문 때도 만료 → 갱신 실패를 되풀이합니다.
      clearTokens(res);
      throw error;
    }
    res.status(204).end();
  });

  router.post('/logout', (req, res) => {
    auth.logout(readToken(req.cookies[REFRESH_COOKIE]));
    clearTokens(res);
    res.status(204).end();
  });

  // 로그인한 적이 없으면 오류가 아니라 null입니다. 쿠키가 있는데 만료됐을 때만 401을 줘서
  // 화면이 "갱신을 시도할 때"와 "그냥 손님일 때"를 구분할 수 있게 합니다.
  router.get('/me', (req, res) => {
    res.json(req.cookies[ACCESS_COOKIE] ? currentUser(req) : null);
  });

  return router;
}

const readToken = (value: unknown) => (typeof value === 'string' ? value : undefined);
