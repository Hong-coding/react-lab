import { beforeEach, describe, expect, it } from 'vitest';
import { selectCount, useCartStore } from '@/features/cart/cartStore';

// 스토어는 React 밖에 있어 화면 없이도 바로 확인할 수 있습니다.
const cart = () => useCartStore.getState();
beforeEach(() => cart().clear());

describe('장바구니', () => {
  it('같은 상품을 두 번 담으면 수량이 늘어난다', () => {
    cart().add(1);
    cart().add(1);
    cart().add(2);
    expect(cart().lines).toEqual([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 1 },
    ]);
    expect(selectCount(cart())).toBe(3);
  });

  it.each([
    [0, 1],
    [-3, 1],
    [NaN, 1],
    [2.7, 2],
    [999, 20],
  ])('수량 %s은(는) %s로 맞춘다', (input, expected) => {
    cart().add(1);
    cart().setQuantity(1, input);
    expect(cart().lines[0]?.quantity).toBe(expected);
  });

  it('내용이 바뀌면 주문 표식도 새로 만든다', () => {
    cart().add(1);
    const before = cart().requestId;
    cart().add(1);
    expect(cart().requestId).not.toBe(before);
  });
});
