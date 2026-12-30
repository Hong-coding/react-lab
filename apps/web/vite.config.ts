import path from 'node:path';
import { fileURLToPath } from 'node:url';
import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '../..');

export default defineConfig(({ mode }) => {
  // 세 번째 인자를 ''로 주면 VITE_로 시작하지 않는 값도 읽습니다. 설정 파일 안에서만 쓰입니다.
  const env = loadEnv(mode, repoRoot, '');
  // changeOrigin을 끄지 않으면 Vite가 Host를 API 주소로 바꿔 보냅니다. 그러면 서버가
  // "화면과 같은 주소에서 온 요청인지"를 비교할 수 없어 로그인 같은 요청을 모두 거절합니다.
  const proxy = {
    '/api': { target: `http://127.0.0.1:${env.API_PORT || 4190}`, changeOrigin: false },
  };

  return {
    envDir: repoRoot,
    // E2E는 개발 서버와 함께 켜질 수 있어 캐시 폴더를 따로 씁니다. 같은 폴더를 쓰면 서로 덮어씁니다.
    cacheDir: env.LAB_CACHE_DIR || path.join(repoRoot, 'node_modules/.vite'),
    plugins: [
      react(),
      // 'use memo'를 적은 컴포넌트만 React Compiler로 처리합니다.
      // 전부 켜면 "왜 다시 그려지는지"를 배우는 예제들이 저절로 최적화돼 버립니다.
      babel({ presets: [reactCompilerPreset({ compilationMode: 'annotation' })] }),
    ],
    resolve: { alias: { '@': path.join(here, 'src') } },
    server: {
      port: 5190,
      strictPort: true,
      // 화면과 API가 같은 주소로 보이게 합니다. CORS 설정도, 다른 사이트 쿠키 문제도 생기지 않습니다.
      proxy,
    },
    preview: { port: 5190, strictPort: true, proxy },
    test: {
      environment: 'jsdom',
      include: ['test/**/*.test.{ts,tsx}'],
      setupFiles: ['test/setup.ts'],
      css: { modules: { classNameStrategy: 'non-scoped' } },
    },
  };
});
