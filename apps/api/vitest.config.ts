import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    // node:sqlite의 "실험 기능" 안내가 테스트 결과를 가리지 않게 합니다.
    execArgv: ['--disable-warning=ExperimentalWarning'],
  },
});
