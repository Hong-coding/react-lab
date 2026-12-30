import { describe, expect, it } from 'vitest';
import { setup } from './helpers';

describe('인증', () => {
  it('로그인한 적이 없으면 오류가 아니라 null을 준다', async () => {
    const { anonymous } = await setup();
    const res = await anonymous.get('/api/auth/me').expect(200);
    expect(res.body).toBeNull();
  });

  it('로그인하면 토큰을 자바스크립트가 못 읽는 쿠키로만 준다', async () => {
    const { anonymous } = await setup();
    const { SEED_ACCOUNTS } = await import('../src/db/seed-accounts');
    const [account] = SEED_ACCOUNTS;
    const res = await anonymous
      .post('/api/auth/login')
      .send({ email: account?.email, password: account?.password });
    expect(res.status).toBe(200);
    expect(Object.keys(res.body).sort()).toEqual(['email', 'id', 'name', 'role']);
    const cookies = res.get('Set-Cookie') ?? [];
    expect(cookies).toHaveLength(2);
    for (const c of cookies) expect(c).toMatch(/HttpOnly.*SameSite=Lax/);
  });

  it('비밀번호가 틀려도, 없는 계정이어도 같은 메시지를 준다', async () => {
    const { anonymous } = await setup();
    const a = await anonymous
      .post('/api/auth/login')
      .send({ email: 'admin@hanbit.test', password: 'wrong' });
    const b = await anonymous
      .post('/api/auth/login')
      .send({ email: 'nobody@hanbit.test', password: 'wrong' });
    expect([a.status, b.status]).toEqual([401, 401]);
    expect(a.body).toEqual(b.body);
  });

  it('다섯 번 틀리면 잠시 막는다', async () => {
    const { anonymous } = await setup();
    const attempt = () =>
      anonymous.post('/api/auth/login').send({ email: 'admin@hanbit.test', password: 'x' });
    for (let i = 0; i < 5; i++) expect((await attempt()).status).toBe(401);
    expect((await attempt()).status).toBe(429);
  });

  it('접근 토큰이 만료되면 401이고, 갱신하면 다시 된다', async () => {
    const { loginAs } = await setup();
    const agent = await loginAs('staff');
    await agent.get('/api/auth/me').expect(200);
    await agent.post('/api/dev/expire-access').expect(204);
    await agent.get('/api/auth/me').expect(401);
    await agent.post('/api/auth/refresh').expect(204);
    await agent.get('/api/auth/me').expect(200);
  });

  it('로그아웃한 뒤 옛 갱신 토큰은 통하지 않는다', async () => {
    const { loginAs, anonymous } = await setup();
    const agent = await loginAs('staff');
    const refreshed = await agent.post('/api/auth/refresh').expect(204);
    const old = (refreshed.get('Set-Cookie') ?? []).map((c) => c.split(';')[0]).join('; ');
    await agent.post('/api/auth/logout').expect(204);
    await anonymous.post('/api/auth/refresh').set('Cookie', old).expect(401);
  });

  it('다른 사이트에서 보낸 변경 요청은 거절한다', async () => {
    const { loginAs } = await setup();
    const agent = await loginAs('staff');
    await agent.post('/api/auth/logout').set('Origin', 'http://evil.test').expect(403);
    await agent.post('/api/auth/logout').set('Origin', 'http://allowed.test').expect(204);
  });

  it('CORS 헤더는 허용한 주소에만 붙는다', async () => {
    const { anonymous } = await setup();
    const evil = await anonymous.get('/api/health').set('Origin', 'http://evil.test');
    expect(evil.headers['access-control-allow-origin']).toBeUndefined();
    const ok = await anonymous.get('/api/health').set('Origin', 'http://allowed.test');
    expect(ok.headers['access-control-allow-origin']).toBe('http://allowed.test');
  });
});
