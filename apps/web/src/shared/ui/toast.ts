import { create } from 'zustand';

interface Toast {
  id: number;
  message: string;
  tone: 'info' | 'error';
}

export const useToastStore = create<{ toasts: Toast[] }>(() => ({ toasts: [] }));
let nextId = 1;

/** 스토어가 React 밖에 있으므로 컴포넌트가 아닌 곳에서도 부를 수 있습니다. Context라면 어렵습니다. */
export function showToast(message: string, tone: Toast['tone'] = 'info'): void {
  const id = nextId++;
  useToastStore.setState((s) => ({ toasts: [...s.toasts, { id, message, tone }].slice(-4) }));
  window.setTimeout(() => {
    useToastStore.setState((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  }, 4000);
}
