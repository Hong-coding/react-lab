import type { RequestHandler } from 'express';

/** 본문, 쿠키, 쿼리 값은 남기지 않습니다. 비밀번호나 토큰이 로그로 새는 가장 흔한 길입니다. */
export const requestLog: RequestHandler = (req, res, next) => {
  const started = performance.now();
  // 라우터를 지나면 req.path가 짧아지므로 들어온 시점의 값을 잡아 둡니다.
  const { method, path } = req;
  res.on('finish', () => {
    const ms = Math.round(performance.now() - started);
    console.log(`${method} ${path} ${res.statusCode} ${ms}ms`);
  });
  next();
};
