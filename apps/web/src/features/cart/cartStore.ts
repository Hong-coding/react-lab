import { MAX_QUANTITY } from '@react-lab/shared';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartLine {
  productId: number;
  quantity: number;
}

interface CartState {
  /**
   * 상품 번호와 수량만 담습니다. 이름과 가격은 서버가 원본이라 여기 복사하면
   * 가격이 바뀐 뒤에도 옛 가격을 보여 주게 됩니다.
   */
  lines: CartLine[];
  /** 내용이 바뀔 때마다 새로 만드는 주문 표식입니다. 같은 내용을 다시 보내면 서버가 한 번만 저장합니다. */
  requestId: string;
  add: (productId: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  // persist가 localStorage에 저장해 새로고침해도 장바구니가 남습니다.
  persist(
    (set) => {
      const change = (update: (lines: CartLine[]) => CartLine[]) =>
        set((s) => ({ lines: update(s.lines), requestId: crypto.randomUUID() }));
      return {
        lines: [],
        requestId: crypto.randomUUID(),
        add: (productId) =>
          change((lines) =>
            lines.some((l) => l.productId === productId)
              ? lines.map((l) =>
                  l.productId === productId ? { ...l, quantity: limit(l.quantity + 1) } : l,
                )
              : [...lines, { productId, quantity: 1 }],
          ),
        setQuantity: (productId, quantity) =>
          change((lines) =>
            lines.map((l) => (l.productId === productId ? { ...l, quantity: limit(quantity) } : l)),
          ),
        remove: (productId) => change((lines) => lines.filter((l) => l.productId !== productId)),
        clear: () => change(() => []),
      };
    },
    {
      name: 'react-lab:cart',
      version: 1,
      partialize: ({ lines, requestId }) => ({ lines, requestId }),
    },
  ),
);

const limit = (quantity: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.trunc(quantity) || 1));

/** 선택자: 숫자만 꺼내 쓰므로, 합계가 그대로면 이 값을 읽는 컴포넌트는 다시 그려지지 않습니다. */
export const selectCount = (s: CartState) => s.lines.reduce((sum, l) => sum + l.quantity, 0);
