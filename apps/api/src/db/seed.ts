import { randomUUID } from 'node:crypto';
import type { OrderStatus } from '@react-lab/shared';
import { hashPassword } from '../lib/password';
import type { Db } from './database';
import { SEED_ACCOUNTS } from './seed-accounts';

const CATEGORIES = [
  ['coffee', '커피'],
  ['tea', '차'],
  ['ade', '에이드·주스'],
  ['dessert', '디저트'],
  ['bakery', '빵'],
] as const;

type SeedProduct = [category: string, name: string, price: number, description: string];

const PRODUCTS: SeedProduct[] = [
  ['coffee', '아메리카노', 4000, '하루에 가장 많이 나가는 기본 커피입니다.'],
  ['coffee', '아이스 아메리카노', 4300, '얼음을 가득 채워 깔끔하게 냅니다.'],
  ['coffee', '카페라떼', 4800, '에스프레소에 데운 우유를 부드럽게 섞었습니다.'],
  ['coffee', '바닐라 라떼', 5300, '바닐라 시럽으로 단맛을 더한 라떼입니다.'],
  ['coffee', '흑당 라떼', 5600, '흑당을 졸여 진한 단맛을 냅니다.'],
  ['coffee', '카푸치노', 4900, '우유 거품을 두껍게 올렸습니다.'],
  ['coffee', '콜드브루', 4700, '찬물로 열두 시간 천천히 내립니다.'],
  ['coffee', '콜드브루 라떼', 5200, '콜드브루에 우유를 더해 부드럽습니다.'],
  ['coffee', '에스프레소', 3500, '원두 맛을 그대로 즐기는 작은 잔입니다.'],
  ['coffee', '카페모카', 5500, '초콜릿과 커피를 함께 담았습니다.'],
  ['tea', '얼그레이', 4500, '베르가못 향이 나는 홍차입니다.'],
  ['tea', '캐모마일', 4500, '카페인이 없어 저녁에도 편하게 마십니다.'],
  ['tea', '말차 라떼', 5700, '제주 말차를 우유에 풀었습니다.'],
  ['tea', '유자차', 5000, '유자청을 넉넉히 넣어 따뜻하게 냅니다.'],
  ['tea', '자몽 허니 블랙티', 5800, '자몽과 꿀을 홍차에 섞었습니다.'],
  ['tea', '페퍼민트', 4500, '입안이 개운해지는 허브차입니다.'],
  ['tea', '밀크티', 5400, '홍차를 진하게 우려 우유와 섞었습니다.'],
  ['ade', '레몬에이드', 5500, '레몬을 직접 짜서 탄산수와 섞습니다.'],
  ['ade', '청포도에이드', 5800, '청포도 과육이 씹힙니다.'],
  ['ade', '자몽에이드', 5800, '쌉쌀한 자몽 과육을 넣었습니다.'],
  ['ade', '딸기 주스', 6300, '물을 넣지 않고 딸기만 갈았습니다.'],
  ['ade', '오렌지 주스', 6000, '주문을 받고 바로 짭니다.'],
  ['ade', '블루베리 스무디', 6500, '블루베리와 요거트를 함께 갈았습니다.'],
  ['dessert', '치즈케이크', 6500, '꾸덕한 뉴욕 스타일 치즈케이크입니다.'],
  ['dessert', '티라미수', 6800, '에스프레소를 적신 시트를 겹겹이 쌓았습니다.'],
  ['dessert', '초코 브라우니', 4500, '겉은 바삭하고 속은 촉촉합니다.'],
  ['dessert', '마카롱 세트', 7500, '그날 구운 마카롱 세 개를 담습니다.'],
  ['dessert', '당근 케이크', 6700, '크림치즈 프로스팅을 올렸습니다.'],
  ['dessert', '푸딩', 4200, '바닐라빈을 넣은 커스터드 푸딩입니다.'],
  ['bakery', '크루아상', 3900, '버터 향이 진한 겹겹의 빵입니다.'],
  ['bakery', '소금빵', 3500, '아침 여덟 시와 오후 두 시에 나옵니다.'],
  ['bakery', '바질 치아바타', 5200, '바질 페스토를 넣어 구웠습니다.'],
  ['bakery', '햄치즈 샌드위치', 6900, '주문을 받고 만들어 냅니다.'],
  ['bakery', '스콘', 3800, '딸기잼과 버터를 함께 드립니다.'],
  ['bakery', '베이글', 3700, '크림치즈를 더할 수 있습니다.'],
  ['bakery', '앙버터', 4800, '팥과 버터를 두껍게 넣었습니다.'],
];

const NAMES = ['하늘', '바다', '구름', '나무', '노을', '이슬', '가람', '다온', '라온', '마루'];

export async function seedIfEmpty(db: Db, now = new Date()): Promise<boolean> {
  if (db.get('SELECT 1 FROM users LIMIT 1')) return false;

  const hashed = await Promise.all(
    SEED_ACCOUNTS.map(async (a) => ({ ...a, hash: await hashPassword(a.password) })),
  );
  // 난수 대신 정해진 순서로 값을 만듭니다. 누가 실행해도 같은 화면이 나와야 문서와 맞습니다.
  const random = createRandom(20260101);

  db.transaction(() => {
    for (const a of hashed) {
      db.run(
        'INSERT INTO users (email, name, role, password_hash) VALUES (?, ?, ?, ?)',
        a.email,
        a.name,
        a.role,
        a.hash,
      );
    }
    const categoryIds = new Map<string, number>();
    for (const [slug, name] of CATEGORIES) {
      categoryIds.set(
        slug,
        db.run('INSERT INTO categories (slug, name) VALUES (?, ?)', slug, name).lastId,
      );
    }
    const products = PRODUCTS.map(([slug, name, price, description], i) => {
      const id = db.run(
        `INSERT INTO products (category_id, name, price, description, sold_out, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        categoryIds.get(slug) ?? 1,
        name,
        price,
        description,
        i % 11 === 7 ? 1 : 0,
        new Date(now.getTime() - (PRODUCTS.length - i) * 3_600_000).toISOString(),
      ).lastId;
      return { id, name, price };
    });

    let seq = 0;
    for (let day = 29; day >= 0; day--) {
      const perDay = 3 + Math.floor(random() * 6);
      const times = Array.from({ length: perDay }, () => orderTime(now, day, random)).sort(
        (a, b) => a.getTime() - b.getTime(),
      );
      times.forEach((at, i) => {
        seq += 1;
        // 진행 중인 주문은 오늘 것 중 가장 최근 몇 건만 둡니다.
        const recent = day === 0 ? perDay - i : 99;
        const status: OrderStatus =
          recent === 1
            ? 'received'
            : recent === 2
              ? 'making'
              : recent === 3
                ? 'ready'
                : random() < 0.06
                  ? 'cancelled'
                  : 'completed';
        const lines = pickLines(products, random);
        const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
        const createdAt = at.toISOString();
        const orderId = db.run(
          `INSERT INTO orders (order_no, client_request_id, status, customer_name, total, created_by, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          `H${String(seq).padStart(5, '0')}`,
          randomUUID(),
          status,
          NAMES[Math.floor(random() * NAMES.length)] ?? '하늘',
          total,
          2,
          createdAt,
        ).lastId;
        for (const l of lines) {
          db.run(
            `INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity)
             VALUES (?, ?, ?, ?, ?)`,
            orderId,
            l.id,
            l.name,
            l.price,
            l.quantity,
          );
        }
        statusPath(status).forEach((to, step, path) => {
          db.run(
            `INSERT INTO order_status_logs (order_id, from_status, to_status, changed_by, changed_at)
             VALUES (?, ?, ?, ?, ?)`,
            orderId,
            path[step - 1] ?? null,
            to,
            2,
            new Date(at.getTime() + step * 180_000).toISOString(),
          );
        });
      });
    }
    for (const text of ['원두 주문하기', '냉장고 온도 확인하기', '새 메뉴 사진 찍기']) {
      db.run('INSERT INTO memos (text, created_at) VALUES (?, ?)', text, now.toISOString());
    }
  });
  return true;
}

function statusPath(status: OrderStatus): OrderStatus[] {
  if (status === 'cancelled') return ['received', 'cancelled'];
  const flow: OrderStatus[] = ['received', 'making', 'ready', 'completed'];
  return flow.slice(0, flow.indexOf(status) + 1);
}

function orderTime(now: Date, daysAgo: number, random: () => number): Date {
  if (daysAgo === 0) {
    // 새벽에 처음 실행해도 미래 시각의 주문이 생기지 않게 지금보다 앞으로만 만듭니다.
    return new Date(now.getTime() - (5 + Math.floor(random() * 170)) * 60_000);
  }
  const at = new Date(now);
  at.setDate(at.getDate() - daysAgo);
  at.setHours(8 + Math.floor(random() * 12), Math.floor(random() * 60), 0, 0);
  return at;
}

function pickLines(
  products: { id: number; name: string; price: number }[],
  random: () => number,
): { id: number; name: string; price: number; quantity: number }[] {
  const picked = new Map<number, { id: number; name: string; price: number; quantity: number }>();
  const count = 1 + Math.floor(random() * 3);
  for (let i = 0; i < count; i++) {
    // 제곱하면 앞쪽 상품이 더 자주 뽑혀 "많이 팔린 상품" 순위가 실제처럼 갈립니다.
    const product = products[Math.floor(random() ** 2 * products.length)];
    if (product) picked.set(product.id, { ...product, quantity: 1 + Math.floor(random() * 2) });
  }
  return [...picked.values()];
}

/** 시드가 같으면 항상 같은 순서를 내는 간단한 난수입니다(mulberry32). */
function createRandom(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
