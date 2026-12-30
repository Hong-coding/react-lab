import type { Page, Product } from '@react-lab/shared';
import { describe, expect, it } from 'vitest';
import { setup } from './helpers';

const input = {
  name: '테스트 음료',
  categoryId: 1,
  price: 5000,
  description: '',
  imageUrl: null,
  soldOut: false,
};
// 1×1 픽셀 PNG
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

describe('상품', () => {
  it('검색·분류·정렬·쪽 나누기가 함께 동작한다', async () => {
    const { anonymous } = await setup();
    const res = await anonymous.get('/api/products').query({
      q: '라떼',
      category: 'coffee',
      sort: 'price-asc',
      pageSize: 2,
      page: 2,
    });
    const body = res.body as Page<Product>;
    expect(body).toMatchObject({ total: 4, totalPages: 2, page: 2 });
    expect(body.items.map((p) => p.price)).toEqual([5300, 5600]);
  });

  it('이상한 쿼리 값은 기본값으로 바꾸고, % 는 글자로 다룬다', async () => {
    const { anonymous } = await setup();
    const odd = await anonymous.get('/api/products?page=abc&sort=drop table&pageSize=9999');
    expect(odd.body).toMatchObject({ page: 1, pageSize: 12 });
    const percent = await anonymous.get('/api/products').query({ q: '%' });
    expect(percent.body.total).toBe(0);
    const injection = await anonymous.get('/api/products').query({ q: "' OR 1=1 --" });
    expect(injection.body.total).toBe(0);
  });

  it('등록은 관리자만 할 수 있다', async () => {
    const { anonymous, loginAs } = await setup();
    await anonymous.post('/api/products').send(input).expect(401);
    await (await loginAs('staff')).post('/api/products').send(input).expect(403);
    await (await loginAs('admin')).post('/api/products').send(input).expect(201);
  });

  it('잘못된 입력은 어느 칸인지 알려 준다', async () => {
    const { loginAs } = await setup();
    const admin = await loginAs('admin');
    const res = await admin
      .post('/api/products')
      .send({ ...input, name: ' ', price: -1, imageUrl: 'https://evil.test/a.png' })
      .expect(400);
    expect(Object.keys(res.body.error.fields).sort()).toEqual(['imageUrl', 'name', 'price']);
  });

  it('먼저 고친 사람이 있으면 409로 알린다', async () => {
    const { loginAs } = await setup();
    const admin = await loginAs('admin');
    await admin
      .put('/api/products/1')
      .send({ ...input, version: 1 })
      .expect(200);
    await admin
      .put('/api/products/1')
      .send({ ...input, version: 1 })
      .expect(409);
  });

  it('삭제한 상품은 목록과 상세에서 사라진다', async () => {
    const { loginAs } = await setup();
    const admin = await loginAs('admin');
    await admin.delete('/api/products/1').expect(204);
    await admin.get('/api/products/1').expect(404);
    await admin.delete('/api/products/1').expect(404);
  });

  it('즐겨찾기는 사람마다 따로이고 여러 번 눌러도 결과가 같다', async () => {
    const { loginAs } = await setup();
    const staff = await loginAs('staff');
    const admin = await loginAs('admin');
    await staff.put('/api/products/1/like').expect(200);
    const again = await staff.put('/api/products/1/like').expect(200);
    expect(again.body.liked).toBe(true);
    expect((await admin.get('/api/products/1')).body.liked).toBe(false);
  });
});

describe('이미지 업로드', () => {
  it('진짜 이미지만 받고 새 이름으로 저장한다', async () => {
    const { loginAs } = await setup();
    const admin = await loginAs('admin');
    const ok = await admin.post('/api/uploads/images').attach('image', PNG, '../../evil.png');
    expect(ok.status).toBe(201);
    expect(ok.body.url).toMatch(/^\/api\/uploads\/[a-f0-9-]+\.png$/);
    const image = await admin.get(ok.body.url as string).expect(200);
    expect(image.headers['x-content-type-options']).toBe('nosniff');
  });

  it('확장자만 바꾼 파일과 2MB를 넘는 파일은 거절한다', async () => {
    const { loginAs } = await setup();
    const admin = await loginAs('admin');
    await admin
      .post('/api/uploads/images')
      .attach('image', Buffer.from('<script>alert(1)</script>'), 'a.png')
      .expect(400);
    const big = Buffer.concat([PNG, Buffer.alloc(2 * 1024 * 1024)]);
    const res = await admin.post('/api/uploads/images').attach('image', big, 'big.png');
    expect(res.status).toBe(400);
    expect(res.body.error.message).toContain('2MB');
  });
});
