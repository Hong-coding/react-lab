import {
  NEXT_STATUSES,
  ORDER_STATUS_LABEL,
  type CursorPage,
  type DashboardSummary,
  type OrderCreateInput,
  type OrderDetail,
  type OrderListQuery,
  type OrderStatus,
  type OrderSummary,
} from '@react-lab/shared';
import type { Db } from '../db/database';
import { AppError, conflict, notFound } from '../lib/errors';
import type { OrderRepository } from '../repositories/orderRepository';
import type { ProductRepository } from '../repositories/productRepository';
import type { OrderEvents } from './orderEvents';

export class OrderService {
  constructor(
    private readonly db: Db,
    private readonly orders: OrderRepository,
    private readonly products: ProductRepository,
    private readonly events: OrderEvents,
  ) {}

  list(query: OrderListQuery): CursorPage<OrderSummary> {
    return this.orders.list(query);
  }

  get(id: number): OrderDetail {
    const summary = this.orders.findSummary(id);
    const extra = this.orders.findExtra(id);
    if (!summary || !extra) throw notFound('주문');
    return { ...summary, ...extra, items: this.orders.items(id), logs: this.orders.logs(id) };
  }

  create(input: OrderCreateInput, userId: number): { order: OrderDetail; created: boolean } {
    // 응답이 유실돼 화면이 같은 주문을 다시 보냈다면, 새로 만들지 않고 처음 만든 것을 돌려줍니다.
    const existing = this.orders.findIdByRequest(input.clientRequestId);
    if (existing) return { order: this.get(existing), created: false };

    const orderId = this.db.transaction(() => {
      const items = mergeSameProduct(input.items).map(({ productId, quantity }) => {
        const product = this.products.find(productId);
        if (!product) {
          throw new AppError(400, 'VALIDATION', '판매하지 않는 상품이 들어 있습니다.', {
            items: `상품 번호 ${productId}`,
          });
        }
        if (product.soldOut) throw conflict(`${product.name}은(는) 품절됐습니다.`);
        // 가격은 화면이 보낸 값이 아니라 DB의 값을 씁니다.
        return { productId, productName: product.name, unitPrice: product.price, quantity };
      });
      return this.orders.insert({
        clientRequestId: input.clientRequestId,
        customerName: input.customerName,
        memo: input.memo,
        total: items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
        createdBy: userId,
        items,
      });
    });
    const order = this.get(orderId);
    // 저장이 확정된 뒤에 알립니다. 먼저 알리면 되돌려진 주문이 화면에 뜰 수 있습니다.
    this.events.publish({ type: 'order-created', order: toSummary(order) });
    return { order, created: true };
  }

  changeStatus(id: number, to: OrderStatus, userId: number): OrderDetail {
    const order = this.get(id);
    if (!NEXT_STATUSES[order.status].includes(to)) {
      throw conflict(
        `${ORDER_STATUS_LABEL[order.status]} 상태에서는 ${ORDER_STATUS_LABEL[to]}(으)로 바꿀 수 없습니다.`,
      );
    }
    const changed = this.db.transaction(() =>
      this.orders.changeStatus(id, order.status, to, userId),
    );
    if (!changed) throw conflict('다른 사람이 먼저 상태를 바꿨습니다.');
    const updated = this.get(id);
    this.events.publish({ type: 'order-status', order: toSummary(updated) });
    return updated;
  }

  dashboard(days: number, now = new Date()): DashboardSummary {
    const from = new Date(now);
    from.setHours(0, 0, 0, 0);
    from.setDate(from.getDate() - (days - 1));
    const since = from.toISOString();
    const totals = this.orders.totals(since);
    const byDate = new Map(this.orders.daily(since).map((d) => [d.date, d]));
    const daily = Array.from({ length: days }, (_, i) => {
      const day = new Date(from);
      day.setDate(day.getDate() + i);
      const date = localDate(day);
      return byDate.get(date) ?? { date, sales: 0, orders: 0 };
    });
    return {
      days,
      ...totals,
      averageOrder: totals.orderCount ? Math.round(totals.totalSales / totals.orderCount) : 0,
      daily,
      topProducts: this.orders.topProducts(since, 5),
    };
  }
}

function mergeSameProduct(items: OrderCreateInput['items']): OrderCreateInput['items'] {
  const merged = new Map<number, number>();
  for (const i of items) merged.set(i.productId, (merged.get(i.productId) ?? 0) + i.quantity);
  return [...merged].map(([productId, quantity]) => ({ productId, quantity }));
}

function toSummary(order: OrderDetail): OrderSummary {
  const { id, orderNo, status, customerName, total, itemCount, firstItemName, createdAt } = order;
  return { id, orderNo, status, customerName, total, itemCount, firstItemName, createdAt };
}

/** toISOString은 UTC 날짜를 주므로 이 PC의 날짜를 직접 만듭니다. */
function localDate(d: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}
