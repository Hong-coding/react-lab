import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Role } from '@react-lab/shared';
import request from 'supertest';
import { createApp } from '../src/app';
import type { Config } from '../src/config';
import { Db } from '../src/db/database';
import { SEED_ACCOUNTS } from '../src/db/seed-accounts';
import { seedIfEmpty } from '../src/db/seed';

/** 테스트마다 새 메모리 DB를 씁니다. 앞 테스트가 남긴 데이터에 결과가 흔들리지 않습니다. */
export async function setup(overrides: Partial<Config> = {}) {
  const db = new Db(':memory:');
  await seedIfEmpty(db);
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'react-lab-'));
  const app = createApp(db, {
    port: 0,
    dataDir,
    webDist: '',
    webOrigins: ['http://allowed.test'],
    accessTtlSeconds: 900,
    refreshTtlSeconds: 3600,
    isDev: true,
    secureCookie: false,
    ...overrides,
  });
  const loginAs = async (role: Role) => {
    const account = SEED_ACCOUNTS.find((a) => a.role === role);
    if (!account) throw new Error('시드 계정이 없습니다.');
    // agent는 브라우저처럼 쿠키를 기억합니다.
    const agent = request.agent(app);
    await agent
      .post('/api/auth/login')
      .send({ email: account.email, password: account.password })
      .expect(200);
    return agent;
  };
  return { app, db, loginAs, anonymous: request(app) };
}
