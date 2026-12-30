import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { AppError } from '../lib/errors';

export class UploadService {
  constructor(readonly dir: string) {}

  /** 파일 이름은 새로 짓습니다. 올린 이름을 그대로 쓰면 `../../` 같은 경로로 다른 파일을 덮을 수 있습니다. */
  async saveImage(data: Buffer): Promise<string> {
    const extension = detectImage(data);
    if (!extension) {
      throw new AppError(400, 'VALIDATION', 'PNG, JPEG, WebP 이미지만 올릴 수 있습니다.');
    }
    await fs.mkdir(this.dir, { recursive: true });
    const name = `${randomUUID()}.${extension}`;
    await fs.writeFile(path.join(this.dir, name), data);
    return `/api/uploads/${name}`;
  }
}

/** 이미지 파일은 종류마다 앞부분 바이트가 정해져 있습니다. 확장자를 바꿔 속인 파일을 여기서 걸러 냅니다. */
function detectImage(data: Buffer): 'png' | 'jpg' | 'webp' | null {
  const hex = data.subarray(0, 8).toString('hex');
  if (hex === '89504e470d0a1a0a') return 'png';
  if (hex.startsWith('ffd8ff')) return 'jpg';
  const riff = data.subarray(0, 4).toString('latin1');
  const webp = data.subarray(8, 12).toString('latin1');
  return riff === 'RIFF' && webp === 'WEBP' ? 'webp' : null;
}
