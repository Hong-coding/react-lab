import { z } from 'zod';

export const dashboardQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(90).catch(7),
});

export interface DashboardSummary {
  days: number;
  totalSales: number;
  orderCount: number;
  averageOrder: number;
  cancelledCount: number;
  /** 주문이 없는 날도 0으로 채워 보냅니다. 빠진 날이 있으면 그래프가 거짓말을 합니다. */
  daily: { date: string; sales: number; orders: number }[];
  topProducts: { productId: number; name: string; quantity: number; sales: number }[];
}
