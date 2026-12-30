import fs from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import express, { type Express } from 'express';
import type { Config } from './config';
import type { Db } from './db/database';
import { notFound } from './lib/errors';
import { attachUser } from './middleware/auth';
import { chaos } from './middleware/chaos';
import { errorHandler } from './middleware/errorHandler';
import { corsFor, originGuard } from './middleware/origin';
import { requestLog } from './middleware/requestLog';
import { MemoRepository } from './repositories/memoRepository';
import { OrderRepository } from './repositories/orderRepository';
import { ProductRepository } from './repositories/productRepository';
import { UserRepository } from './repositories/userRepository';
import { authRoutes } from './routes/auth';
import { dashboardRoutes, devRoutes, memoRoutes } from './routes/misc';
import { orderRoutes } from './routes/orders';
import { productRoutes } from './routes/products';
import { uploadRoutes } from './routes/uploads';
import { AuthService } from './services/authService';
import { MemoService } from './services/memoService';
import { OrderEvents } from './services/orderEvents';
import { OrderService } from './services/orderService';
import { ProductService } from './services/productService';
import { UploadService } from './services/uploadService';

/**
 * 부품을 만들어 끼우는 일을 한 곳에 모읍니다. 포트를 여는 일(server.ts)과 나눠 두어
 * 테스트가 포트 없이 메모리 DB로 앱 전체를 돌려 볼 수 있습니다.
 */
export function createApp(db: Db, config: Config, options: { log?: boolean } = {}): Express {
  const productRepository = new ProductRepository(db);
  const events = new OrderEvents();
  const auth = new AuthService(new UserRepository(db), {
    accessSeconds: config.accessTtlSeconds,
    refreshSeconds: config.refreshTtlSeconds,
  });
  const products = new ProductService(productRepository);
  const orders = new OrderService(db, new OrderRepository(db), productRepository, events);
  const memos = new MemoService(new MemoRepository(db));
  const uploads = new UploadService(path.join(config.dataDir, 'uploads'));

  const app = express();
  app.disable('x-powered-by');

  const api = express.Router();
  if (options.log) api.use(requestLog);
  api.use(corsFor(config.webOrigins));
  if (config.isDev) api.use(chaos);
  api.use(originGuard(config.webOrigins));
  api.use(express.json({ limit: '100kb' }));
  api.use(cookieParser());
  api.use(attachUser(auth));

  api.get('/health', (_req, res) => {
    res.json({ ok: true });
  });
  api.use('/auth', authRoutes(auth, config));
  api.get('/categories', (_req, res) => {
    res.json(products.categories());
  });
  api.use('/products', productRoutes(products));
  api.use('/orders', orderRoutes(orders, events));
  api.use('/uploads', uploadRoutes(uploads));
  api.use('/dashboard', dashboardRoutes(orders));
  api.use('/lab/memos', memoRoutes(memos));
  if (config.isDev) api.use('/dev', devRoutes(auth, orders, products));
  api.use(() => {
    throw notFound('요청한 주소의');
  });
  app.use('/api', api);

  // 빌드한 화면이 있으면 함께 내보냅니다. 서버 하나, 주소 하나로 배포할 수 있습니다.
  const indexHtml = path.join(config.webDist, 'index.html');
  if (!config.isDev && fs.existsSync(indexHtml)) {
    // 파일 이름에 내용 해시가 붙으므로 오래 캐시해도 안전합니다.
    app.use('/assets', express.static(path.join(config.webDist, 'assets'), assetCache));
    app.use(express.static(config.webDist, { index: false }));
    // /orders/3에서 새로고침하면 서버에는 그런 파일이 없습니다. index.html을 주면 React Router가 이어받습니다.
    app.get('/{*path}', (_req, res) => {
      res.set('Cache-Control', 'no-cache').sendFile(indexHtml);
    });
  }

  app.use(errorHandler);
  return app;
}

const assetCache = { immutable: true, maxAge: '1y', fallthrough: false };
