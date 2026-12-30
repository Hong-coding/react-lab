import {
  orderCreateSchema,
  orderListQuerySchema,
  orderStatusSchema,
  type OrderEvent,
} from '@react-lab/shared';
import { Router } from 'express';
import { parse, parseId } from '../lib/validate';
import { currentUser, requireRole } from '../middleware/auth';
import type { OrderEvents } from '../services/orderEvents';
import type { OrderService } from '../services/orderService';

const HEARTBEAT_MS = 25_000;

export function orderRoutes(orders: OrderService, events: OrderEvents): Router {
  const router = Router();
  router.use(requireRole());

  router.get('/', (req, res) => {
    res.json(orders.list(parse(orderListQuerySchema, req.query)));
  });

  router.post('/', (req, res) => {
    const input = parse(orderCreateSchema, req.body);
    const { order, created } = orders.create(input, currentUser(req).id);
    res.status(created ? 201 : 200).json(order);
  });

  // '/:id'보다 위에 있어야 합니다. 아래에 두면 "stream"을 주문 번호로 읽습니다.
  router.get('/stream', (req, res) => {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    res.write('retry: 3000\n\n');
    const send = (event: OrderEvent) => res.write(`data: ${JSON.stringify(event)}\n\n`);
    const unsubscribe = events.subscribe(send);
    // 오래 조용하면 중간 장비가 연결을 끊습니다. 콜론으로 시작하는 줄은 화면에 전달되지 않는 주석입니다.
    const heartbeat = setInterval(() => res.write(': ping\n\n'), HEARTBEAT_MS);
    req.on('close', () => {
      clearInterval(heartbeat);
      unsubscribe();
    });
  });

  router.get('/:id', (req, res) => {
    res.json(orders.get(parseId(req.params.id)));
  });

  router.patch('/:id/status', (req, res) => {
    const { status } = parse(orderStatusSchema, req.body);
    res.json(orders.changeStatus(parseId(req.params.id), status, currentUser(req).id));
  });

  return router;
}
