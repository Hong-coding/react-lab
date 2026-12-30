import { randomUUID } from 'node:crypto';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import type { CursorPage, DashboardSummary, OrderSummary } from '@react-lab/shared';
import { describe, expect, it } from 'vitest';
import { setup } from './helpers';

const newOrder = (extra: object = {}) => ({
  clientRequestId: randomUUID(),
  customerName: '하늘',
  memo: '',
  items: [
    { productId: 1, quantity: 2 },
    { productId: 3, quantity: 1 },
  ],
  ...extra,
});

describe('주문', () => {
  it('금액은 서버가 계산하고 화면이 보낸 금액은 무시한다', async () => {
    const { loginAs } = await setup();
    const staff = await loginAs('staff');
    const res = await staff
      .post('/api/orders')
      .send({ ...newOrder(), total: 1 })
      .expect(201);
    expect(res.body).toMatchObject({ total: 4000 * 2 + 4800, status: 'received', itemCount: 2 });
  });

  it('같은 요청을 두 번 보내도 주문은 하나다', async () => {
    const { loginAs } = await setup();
    const staff = await loginAs('staff');
    const body = newOrder();
    const first = await staff.post('/api/orders').send(body).expect(201);
    const second = await staff.post('/api/orders').send(body).expect(200);
    expect(second.body.id).toBe(first.body.id);
  });

  it('품절 상품이 섞이면 전체를 저장하지 않는다', async () => {
    const { loginAs, db } = await setup();
    const staff = await loginAs('staff');
    const count = () => db.get<{ n: number }>('SELECT COUNT(*) AS n FROM orders')?.n;
    const before = count();
    db.run('UPDATE products SET sold_out = 1 WHERE id = 3');
    await staff.post('/api/orders').send(newOrder()).expect(409);
    expect(count()).toBe(before);
  });

  it('정해진 순서로만 상태가 바뀌고 이력이 남는다', async () => {
    const { loginAs } = await setup();
    const staff = await loginAs('staff');
    const { id } = (await staff.post('/api/orders').send(newOrder())).body as OrderSummary;
    const change = (status: string) => staff.patch(`/api/orders/${id}/status`).send({ status });
    await change('completed').expect(409);
    await change('making').expect(200);
    await change('making').expect(409);
    const ready = await change('ready').expect(200);
    expect(ready.body.logs.map((l: { toStatus: string }) => l.toStatus)).toEqual([
      'received',
      'making',
      'ready',
    ]);
  });

  it('커서로 끝까지 넘겨도 겹치거나 빠지는 주문이 없다', async () => {
    const { loginAs, db } = await setup();
    const staff = await loginAs('staff');
    const seen: number[] = [];
    let cursor: number | null = null;
    do {
      const res = await staff.get('/api/orders').query({ limit: 50, ...(cursor && { cursor }) });
      const page = res.body as CursorPage<OrderSummary>;
      seen.push(...page.items.map((o) => o.id));
      cursor = page.nextCursor;
    } while (cursor);
    expect(new Set(seen).size).toBe(seen.length);
    expect(seen.length).toBe(db.get<{ n: number }>('SELECT COUNT(*) AS n FROM orders')?.n);
  });

  it('로그인하지 않으면 볼 수 없다', async () => {
    const { anonymous } = await setup();
    await anonymous.get('/api/orders').expect(401);
    await anonymous.get('/api/orders/stream').expect(401);
  });

  it('새 주문이 들어오면 SSE로 알려 준다', async () => {
    const { app, loginAs } = await setup();
    const server = app.listen(0);
    try {
      const staff = await loginAs('staff');
      const refreshed = await staff.post('/api/auth/refresh');
      const cookie = (refreshed.get('Set-Cookie') ?? []).map((c) => c.split(';')[0]).join('; ');
      const { port } = server.address() as AddressInfo;
      const received = new Promise<string>((resolve, reject) => {
        const req = http.get({ port, path: '/api/orders/stream', headers: { cookie } }, (res) => {
          res.setEncoding('utf8');
          res.on('data', (chunk: string) => {
            if (chunk.startsWith('retry')) void staff.post('/api/orders').send(newOrder()).then();
            if (chunk.startsWith('data:')) {
              resolve(chunk);
              req.destroy();
            }
          });
        });
        req.on('error', reject);
      });
      expect(await received).toContain('"type":"order-created"');
    } finally {
      server.closeAllConnections();
      server.close();
    }
  });
});

describe('대시보드', () => {
  it('관리자만 보고, 주문 없는 날도 0으로 채우며 합계가 맞는다', async () => {
    const { loginAs } = await setup();
    await (await loginAs('staff')).get('/api/dashboard/summary').expect(403);
    const res = await (await loginAs('admin')).get('/api/dashboard/summary?days=60').expect(200);
    const body = res.body as DashboardSummary;
    expect(body.daily).toHaveLength(60);
    expect(body.daily.reduce((s, d) => s + d.sales, 0)).toBe(body.totalSales);
    expect(body.topProducts).toHaveLength(5);
  });
});

describe('학습용 기능', () => {
  it('지연·오류 헤더는 개발 모드에서만 듣는다', async () => {
    const dev = await setup();
    await dev.anonymous.get('/api/health').set('X-Lab-Fail-Rate', '1').expect(503);
    const prod = await setup({ isDev: false });
    await prod.anonymous.get('/api/health').set('X-Lab-Fail-Rate', '1').expect(200);
    await (await prod.loginAs('staff')).post('/api/dev/expire-access').expect(404);
  });

  it('메모를 만들고 고치고 지운다', async () => {
    const { anonymous } = await setup();
    const created = await anonymous.post('/api/lab/memos').send({ text: '연습' }).expect(201);
    const url = `/api/lab/memos/${created.body.id}`;
    const patched = await anonymous.patch(url).send({ done: true }).expect(200);
    expect(patched.body).toMatchObject({ text: '연습', done: true });
    await anonymous.patch(url).send({}).expect(400);
    await anonymous.delete(url).expect(204);
    await anonymous.delete(url).expect(404);
  });

  it('잘못된 JSON은 500이 아니라 400이다', async () => {
    const { anonymous } = await setup();
    await anonymous
      .post('/api/lab/memos')
      .set('Content-Type', 'application/json')
      .send('{oops')
      .expect(400);
  });
});
