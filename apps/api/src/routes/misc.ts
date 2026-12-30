import { randomUUID } from 'node:crypto';
import { dashboardQuerySchema, memoInputSchema, memoPatchSchema } from '@react-lab/shared';
import { Router } from 'express';
import { parse, parseId } from '../lib/validate';
import { ACCESS_COOKIE, currentUser, requireRole } from '../middleware/auth';
import type { AuthService } from '../services/authService';
import type { MemoService } from '../services/memoService';
import type { OrderService } from '../services/orderService';
import type { ProductService } from '../services/productService';

export function dashboardRoutes(orders: OrderService): Router {
  const router = Router();
  router.get('/summary', requireRole('admin'), (req, res) => {
    res.json(orders.dashboard(parse(dashboardQuerySchema, req.query).days));
  });
  return router;
}

export function memoRoutes(memos: MemoService): Router {
  const router = Router();
  router.get('/', (_req, res) => {
    res.json(memos.list());
  });
  router.post('/', (req, res) => {
    res.status(201).json(memos.create(parse(memoInputSchema, req.body)));
  });
  router.patch('/:id', (req, res) => {
    res.json(memos.patch(parseId(req.params.id), parse(memoPatchSchema, req.body)));
  });
  router.delete('/:id', (req, res) => {
    memos.remove(parseId(req.params.id));
    res.status(204).end();
  });
  return router;
}

/** 개발 모드에서만 연결됩니다(app.ts). 운영에서는 주소 자체가 없습니다. */
export function devRoutes(
  auth: AuthService,
  orders: OrderService,
  products: ProductService,
): Router {
  const router = Router();
  router.use(requireRole());

  router.post('/expire-access', (req, res) => {
    const token: unknown = req.cookies[ACCESS_COOKIE];
    if (typeof token === 'string') auth.expireAccess(token);
    res.status(204).end();
  });

  router.post('/simulate-order', (req, res) => {
    const { items } = products.list({
      q: '',
      category: '',
      sort: 'newest',
      available: true,
      page: 1,
      pageSize: 60,
    });
    const picked = items[Math.floor(Math.random() * items.length)];
    if (!picked) {
      res.status(204).end();
      return;
    }
    const { order } = orders.create(
      {
        clientRequestId: randomUUID(),
        customerName: '다른 단말',
        memo: '',
        items: [{ productId: picked.id, quantity: 1 }],
      },
      currentUser(req).id,
    );
    res.status(201).json(order);
  });
  return router;
}
