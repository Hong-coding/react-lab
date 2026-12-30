import path from 'node:path';
import { fileURLToPath } from 'node:url';

const apiRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(apiRoot, '../..');

export interface Config {
  port: number;
  dataDir: string;
  webDist: string;
  webOrigins: string[];
  accessTtlSeconds: number;
  refreshTtlSeconds: number;
  /** 지연·오류 스위치와 /api/dev 주소는 개발 모드에서만 켭니다. */
  isDev: boolean;
  /** HTTPS로만 쿠키를 보낼지. http인 로컬에서 켜면 로그인이 안 됩니다. */
  secureCookie: boolean;
}

export function loadConfig(): Config {
  try {
    // .env는 선택입니다. 없으면 아래 기본값으로 돕니다.
    process.loadEnvFile(path.join(repoRoot, '.env'));
  } catch {
    // 파일이 없는 것은 정상이므로 조용히 넘어갑니다.
  }
  const env = process.env;
  return {
    port: positiveInt(env.API_PORT, 4190),
    dataDir: path.resolve(apiRoot, env.DATA_DIR ?? './data'),
    webDist: path.join(repoRoot, 'apps/web/dist'),
    webOrigins: (env.WEB_ORIGINS ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    accessTtlSeconds: positiveInt(env.ACCESS_TOKEN_TTL_SECONDS, 15 * 60),
    refreshTtlSeconds: 14 * 24 * 60 * 60,
    isDev: process.env.NODE_ENV !== 'production',
    secureCookie: env.COOKIE_SECURE === 'true',
  };
}

function positiveInt(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}
