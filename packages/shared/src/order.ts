import { z } from 'zod';

export const ORDER_STATUSES = ['received', 'making', 'ready', 'completed', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  received: '접수',
  making: '제조 중',
  ready: '준비 완료',
  completed: '전달 완료',
  cancelled: '취소',
};

/**
 * 어떤 상태에서 어떤 상태로 갈 수 있는지를 표 하나로 둡니다.
 * 화면은 이 표로 버튼을 그리고, 서버는 같은 표로 요청을 거절합니다.
 */
export const NEXT_STATUSES: Record<OrderStatus, readonly OrderStatus[]> = {
  received: ['making', 'cancelled'],
  making: ['ready', 'cancelled'],
  ready: ['completed'],
  completed: [],
  cancelled: [],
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
});
export type OrderCreateInput = z.infer<typeof orderCreateSchema>;

export const orderStatusSchema = z.object({ status: z.enum(ORDER_STATUSES) });

export const orderListQuerySchema = z.object({
  status: z.enum(ORDER_STATUSES).optional().catch(undefined),
  cursor: z.coerce.number().int().positive().optional().catch(undefined),
  limit: z.coerce.number().int().min(1).max(50).catch(15),
});
export type OrderListQuery = z.infer<typeof orderListQuerySchema>;

export interface OrderSummary {
  id: number;
  orderNo: string;
  status: OrderStatus;
  customerName: string;
  total: number;
  itemCount: number;
  /** 목록에서 "아메리카노 외 2건"을 그릴 때 씁니다. */
  firstItemName: string;
  createdAt: string;
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderStatusLog {
  id: number;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  changedBy: string;
  changedAt: string;
}

export interface OrderDetail extends OrderSummary {
  memo: string;
  createdBy: string;
  items: OrderItem[];
  logs: OrderStatusLog[];
}

/** SSE로 흘려보내는 알림. type으로 구분하는 유니언이라 switch에서 빠뜨린 경우를 타입이 잡아 줍니다. */
export type OrderEvent =
  { type: 'order-created'; order: OrderSummary } | { type: 'order-status'; order: OrderSummary };
