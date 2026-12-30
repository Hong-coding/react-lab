import { z } from 'zod';
import type { OrderCreateInput, OrderStatus } from './api';

/** 화면에 보일 순서입니다. 서버에 없는 상태를 적으면 satisfies가 막습니다. */
export const ORDER_STATUSES = [
  'received',
  'making',
  'ready',
  'completed',
  'cancelled',
] as const satisfies readonly OrderStatus[];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  received: '접수',
  making: '제조 중',
  ready: '준비 완료',
  completed: '전달 완료',
  cancelled: '취소',
};

export const MAX_QUANTITY = 20;

export const orderCreateSchema = z.object({
  /** 같은 주문이 두 번 전송돼도 한 번만 만들어지게 하는 표식입니다. 화면이 만들어 보냅니다. */
  clientRequestId: z.uuid(),
  customerName: z
    .string()
    .trim()
    .min(1, '부를 이름을 입력해 주세요.')
    .max(20, '20자까지 쓸 수 있습니다.'),
  memo: z.string().trim().max(100, '100자까지 쓸 수 있습니다.'),
  // 가격은 받지 않습니다. 화면이 보낸 금액을 믿으면 0원 주문을 만들 수 있습니다.
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(MAX_QUANTITY),
      }),
    )
    .min(1, '상품을 하나 이상 담아 주세요.')
    .max(30, '한 번에 30종류까지 주문할 수 있습니다.'),
}) satisfies z.ZodType<OrderCreateInput>;

export const orderListQuerySchema = z.object({
  status: z.enum(ORDER_STATUSES).optional().catch(undefined),
});
