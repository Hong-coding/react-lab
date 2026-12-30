import { IMAGE_MAX_BYTES } from '@react-lab/shared';
import express, { Router } from 'express';
import multer from 'multer';
import { AppError } from '../lib/errors';
import { requireRole } from '../middleware/auth';
import type { UploadService } from '../services/uploadService';

export function uploadRoutes(uploads: UploadService): Router {
  const router = Router();
  // 메모리에 받아 내용을 확인한 뒤에만 디스크에 씁니다. 크기 제한이 있어 메모리가 넘치지 않습니다.
  const receive = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: IMAGE_MAX_BYTES, files: 1 },
  });

  router.post('/images', requireRole('admin'), receive.single('image'), async (req, res) => {
    if (!req.file) throw new AppError(400, 'VALIDATION', '이미지를 골라 주세요.');
    res.status(201).json({ url: await uploads.saveImage(req.file.buffer) });
  });

  router.use(
    express.static(uploads.dir, {
      index: false,
      immutable: true,
      maxAge: '30d',
      // 브라우저가 내용을 보고 "이건 HTML이네" 하고 실행하는 일을 막습니다.
      setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
    }),
  );
  return router;
}
