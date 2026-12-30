import type {
  DashboardSummary,
  OrderItem,
  OrderListQuery,
  OrderStatus,
  OrderStatusLog,
  OrderSummary,
} from '@react-lab/shared';
import type { SQLInputValue } from 'node:sqlite';
import type { Db } from '../db/database';

const SELECT_SUMMARY = `
  SELECT o.id, o.order_no AS orderNo, o.status, o.customer_name AS customerName, o.total,
         o.created_at AS createdAt,
         (SELECT COUNT(*) FROM order_items i WHERE i.order_id = o.id) AS itemCount,
         (SELECT i.product_name FROM order_items i WHERE i.order_id = o.id ORDER BY i.id LIMIT 1) AS firstItemName
  FROM orders o`;

export interface NewOrder {
  clientRequestId: string;
  customerName: string;
  memo: string;
  total: number;
  createdBy: number;
  items: Omit<OrderItem, 'id'>[];
}

export class OrderRepository {
  constructor(private readonly db: Db) {}

  /** 다음 쪽이 있는지 알아내려고 한 건 더 읽습니다. 전체 개수를 세지 않아 빠릅니다. */
  list(query: OrderListQuery): { items: OrderSummary[]; nextCursor: number | null } {
    const where = ['1 = 1'];
    const params: SQLInputValue[] = [];
    if (query.status) {
      where.push('o.status = ?');
      params.push(query.status);
    }
    if (query.cursor) {
      where.push('o.id < ?');
      params.push(query.cursor);
    }
    const rows = this.db.all<OrderSummary>(
      `${SELECT_SUMMARY} WHERE ${where.join(' AND ')} ORDER BY o.id DESC LIMIT ?`,
      ...params,
      query.limit + 1,
    );
    const items = rows.slice(0, query.limit);
    return { items, nextCursor: rows.length > query.limit ? (items.at(-1)?.id ?? null) : null };
  }

  findSummary(id: number): OrderSummary | undefined {
    return this.db.get(`${SELECT_SUMMARY} WHERE o.id = ?`, id);
  }

  findIdByRequest(clientRequestId: string): number | undefined {
    return this.db.get<{ id: number }>(
      'SELECT id FROM orders WHERE client_request_id = ?',
      clientRequestId,
    )?.id;
  }

  findExtra(id: number): { memo: string; createdBy: string } | undefined {
    return this.db.get(
      'SELECT o.memo, u.name AS createdBy FROM orders o JOIN users u ON u.id = o.created_by WHERE o.id = ?',
      id,
    );
  }

  items(orderId: number): OrderItem[] {
    return this.db.all(
      `SELECT id, product_id AS productId, product_name AS productName, unit_price AS unitPrice, quantity
       FROM order_items WHERE order_id = ? ORDER BY id`,
      orderId,
    );
  }

  logs(orderId: number): OrderStatusLog[] {
    return this.db.all(
      `SELECT l.id, l.from_status AS fromStatus, l.to_status AS toStatus, u.name AS changedBy,
              l.changed_at AS changedAt
       FROM order_status_logs l JOIN users u ON u.id = l.changed_by WHERE l.order_id = ? ORDER BY l.id`,
      orderId,
    );
  }

  /** 반드시 트랜잭션 안에서 부릅니다. 주문번호를 정하고 저장하기까지 끼어들 틈이 없어야 합니다. */
  insert(order: NewOrder): number {
    const next =
      this.db.get<{ n: number }>('SELECT COALESCE(MAX(id), 0) + 1 AS n FROM orders')?.n ?? 1;
    const now = new Date().toISOString();
    const orderId = this.db.run(
      `INSERT INTO orders (order_no, client_request_id, status, customer_name, memo, total, created_by, created_at)
       VALUES (?, ?, 'received', ?, ?, ?, ?, ?)`,
      `H${String(next).padStart(5, '0')}`,
      order.clientRequestId,
      order.customerName,
      order.memo,
      order.total,
      order.createdBy,
      now,
    ).lastId;
    for (const item of order.items) {
      this.db.run(
        `INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity)
         VALUES (?, ?, ?, ?, ?)`,
        orderId,
        item.productId,
        item.productName,
        item.unitPrice,
        item.quantity,
      );
    }
    this.insertLog(orderId, null, 'received', order.createdBy, now);
    return orderId;
  }

  /** from이 아직 그대로일 때만 바꿉니다. 두 단말이 동시에 눌러도 한쪽만 성공합니다. */
  changeStatus(id: number, from: OrderStatus, to: OrderStatus, userId: number): boolean {
    const changed =
      this.db.run('UPDATE orders SET status = ? WHERE id = ? AND status = ?', to, id, from)
        .changes > 0;
    if (changed) this.insertLog(id, from, to, userId, new Date().toISOString());
    return changed;
  }

  /** 취소된 주문은 매출에서 뺍니다. */
  totals(since: string): { totalSales: number; orderCount: number; cancelledCount: number } {
    return (
      this.db.get(
        `SELECT COALESCE(SUM(CASE WHEN status <> 'cancelled' THEN total END), 0) AS totalSales,
                COUNT(CASE WHEN status <> 'cancelled' THEN 1 END) AS orderCount,
                COUNT(CASE WHEN status = 'cancelled' THEN 1 END) AS cancelledCount
         FROM orders WHERE created_at >= ?`,
        since,
      ) ?? { totalSales: 0, orderCount: 0, cancelledCount: 0 }
    );
  }

  /** 저장은 UTC, 집계는 이 PC의 시간대로 합니다. UTC로 묶으면 아침 주문이 전날로 잡힙니다. */
  daily(since: string): DashboardSummary['daily'] {
    return this.db.all(
      `SELECT date(created_at, 'localtime') AS date, SUM(total) AS sales, COUNT(*) AS orders
       FROM orders WHERE created_at >= ? AND status <> 'cancelled' GROUP BY 1 ORDER BY 1`,
      since,
    );
  }

  topProducts(since: string, limit: number): DashboardSummary['topProducts'] {
    return this.db.all(
      `SELECT i.product_id AS productId, MAX(i.product_name) AS name, SUM(i.quantity) AS quantity,
              SUM(i.quantity * i.unit_price) AS sales
       FROM order_items i JOIN orders o ON o.id = i.order_id
       WHERE o.created_at >= ? AND o.status <> 'cancelled'
       GROUP BY i.product_id ORDER BY quantity DESC, sales DESC LIMIT ?`,
      since,
      limit,
    );
  }

  private insertLog(
    orderId: number,
    from: OrderStatus | null,
    to: OrderStatus,
    userId: number,
    at: string,
  ): void {
    this.db.run(
      `INSERT INTO order_status_logs (order_id, from_status, to_status, changed_by, changed_at)
       VALUES (?, ?, ?, ?, ?)`,
      orderId,
      from,
      to,
      userId,
      at,
    );
  }
}
