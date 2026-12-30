import { build } from 'esbuild';

// 우리 코드와 packages/shared만 한 파일로 묶습니다. express 같은 패키지는 node_modules에서 읽습니다.
await build({
  entryPoints: ['src/server.ts'],
  outfile: 'dist/server.js',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  sourcemap: true,
  external: ['express', 'multer', 'cookie-parser', 'zod'],
  // 빌드한 결과는 항상 운영 모드로 돕니다. 지연·오류 스위치가 실수로 켜지지 않습니다.
  define: { 'process.env.NODE_ENV': '"production"' },
});
