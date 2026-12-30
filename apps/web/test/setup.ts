import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// jsdom은 화면을 실제로 그리지 않아 크기나 스크롤과 관련된 기능이 없습니다. 없는 것만 채웁니다.
class FakeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
vi.stubGlobal('IntersectionObserver', FakeObserver);
vi.stubGlobal('ResizeObserver', FakeObserver);
vi.stubGlobal('matchMedia', () => ({
  matches: false,
  addEventListener() {},
  removeEventListener() {},
}));

afterEach(() => {
  cleanup();
  localStorage.clear();
});
