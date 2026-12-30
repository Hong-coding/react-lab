import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProgressState {
  done: Record<string, true>;
  toggle: (slug: string) => void;
}

/** 어디까지 봤는지는 이 브라우저에만 남깁니다. 서버에 둘 만큼 중요한 정보가 아닙니다. */
export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      done: {},
      toggle: (slug) =>
        set(({ done }) => {
          const { [slug]: finished, ...rest } = done;
          return { done: finished ? rest : { ...done, [slug]: true } };
        }),
    }),
    { name: 'react-lab:progress' },
  ),
);
