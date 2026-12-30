import { create } from 'zustand';
import { configureApi, type ApiEnd } from '@/shared/api/client';

export interface ApiLog {
  id: number;
  method: string;
  url: string;
  startedAt: number;
  /** 아직 응답이 오지 않았으면 undefined입니다. */
  end?: ApiEnd & { ms: number };
}

interface LabState {
  open: boolean;
  delay: number;
  failRate: number;
  showRenders: boolean;
  logs: ApiLog[];
  set: (patch: Partial<Pick<LabState, 'open' | 'delay' | 'failRate' | 'showRenders'>>) => void;
  clear: () => void;
}

const MAX_LOGS = 60;
const MAX_BODY = 3000;

export const useLabStore = create<LabState>((set) => ({
  open: false,
  delay: 0,
  failRate: 0,
  showRenders: false,
  logs: [],
  set: (patch) => set(patch),
  clear: () => set({ logs: [] }),
}));

let nextId = 1;

/** API 클라이언트에 "엿보는 창"을 답니다. 요청 본문은 비밀번호가 들어 있을 수 있어 기록하지 않습니다. */
export function installApiObserver(): void {
  configureApi({
    headers: () => {
      const { delay, failRate } = useLabStore.getState();
      const headers: Record<string, string> = {};
      if (import.meta.env.DEV && delay > 0) headers['X-Lab-Delay'] = String(delay);
      if (import.meta.env.DEV && failRate > 0) headers['X-Lab-Fail-Rate'] = String(failRate);
      return headers;
    },
    start: ({ method, url }) => {
      const id = nextId++;
      const startedAt = performance.now();
      const log: ApiLog = { id, method, url, startedAt: Date.now() };
      // useSuspenseQuery는 그리는 도중에 요청을 시작합니다. 그때 바로 state를 바꾸면 React가
      // "그리는 중에 다른 컴포넌트를 바꿨다"고 경고하므로, 그리기가 끝난 직후로 미룹니다.
      queueMicrotask(() =>
        useLabStore.setState((s) => ({ logs: [log, ...s.logs].slice(0, MAX_LOGS) })),
      );
      return (end) => {
        const ms = Math.round(performance.now() - startedAt);
        const done = { ...end, body: end.body.slice(0, MAX_BODY), ms };
        useLabStore.setState((s) => ({
          logs: s.logs.map((l) => (l.id === id ? { ...l, end: done } : l)),
        }));
      };
    },
  });
}
