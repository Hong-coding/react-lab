import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const WEB = 'http://localhost:5191';
const API_PORT = '4191';

/**
 * 개발 서버와 다른 포트, 다른 DB(.e2e)를 씁니다. 테스트가 만든 주문이 연습하던 데이터에 섞이지 않고,
 * 개발 서버를 켜 둔 채로도 돌릴 수 있습니다.
 */
const env = {
  API_PORT,
  DATA_DIR: '../../.e2e',
  ACCESS_TOKEN_TTL_SECONDS: '900',
  LAB_CACHE_DIR: path.resolve('node_modules/.vite-e2e'),
};

export default defineConfig({
  testDir: 'e2e',
  // 같은 DB를 함께 쓰므로 너무 많이 겹치지 않게 합니다.
  workers: 5,
  fullyParallel: true,
  // 처음 켠 Vite는 파일을 그때그때 바꿔 주느라 첫 화면이 느립니다.
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: 'list',
  // 로그인처럼 바탕이 깨지면 모두 실패하므로, 끝까지 기다리지 않고 멈춥니다.
  maxFailures: 15,
  use: {
    baseURL: WEB,
    locale: 'ko-KR',
    // 브라우저를 따로 내려받지 않도록 PC에 설치된 Chrome을 씁니다.
    // 없으면 E2E_BROWSER=msedge, 또는 `npx playwright install chromium` 뒤 E2E_BROWSER=chromium.
    channel: process.env.E2E_BROWSER ?? 'chrome',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'desktop', use: { viewport: { ...devices['Desktop Chrome'].viewport } } }],
  webServer: [
    {
      command: 'npm run db:reset && npm run dev:api',
      url: `http://127.0.0.1:${API_PORT}/api/categories`,
      env,
      // Java를 컴파일하고 켜는 시간까지 넉넉히 기다립니다.
      timeout: 180_000,
    },
    { command: 'npm run dev -w @react-lab/web -- --port 5191', url: WEB, env },
  ],
});
