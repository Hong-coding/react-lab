import { productInputSchema, productListQuerySchema, productUpdateSchema } from '@react-lab/shared';
import { Router } from 'express';
import { parse, parseId } from '../lib/validate';
import { currentUser, requireRole } from '../middleware/auth';
import type { ProductService } from '../services/productService';

/** 라우트는 "꺼내고, 검사하고, 넘기고, 돌려주는" 일만 합니다. 규칙은 서비스에 둡니다. */
export function productRoutes(products: ProductService): Router {
  const router = Router();

  router.get('/', (req, res) => {
    res.json(products.list(parse(productListQuerySchema, req.query), req.user?.id));
  });

  router.get('/:id', (req, res) => {
    res.json(products.get(parseId(req.params.id), req.user?.id));
  });

  router.post('/', requireRole('admin'), (req, res) => {
    const input = parse(productInputSchema, req.body);
    res.status(201).json(products.create(input, currentUser(req).id));
  });

  router.put('/:id', requireRole('admin'), (req, res) => {
    const input = parse(productUpdateSchema, req.body);
    res.json(products.update(parseId(req.params.id), input, currentUser(req).id));
  });

  router.delete('/:id', requireRole('admin'), (req, res) => {
    products.remove(parseId(req.params.id));
    res.status(204).end();
  });

  router.put('/:id/like', requireRole(), (req, res) => {
    res.json(products.setLike(currentUser(req).id, parseId(req.params.id), true));
  });

  router.delete('/:id/like', requireRole(), (req, res) => {
    res.json(products.setLike(currentUser(req).id, parseId(req.params.id), false));
  });

  return router;
}
