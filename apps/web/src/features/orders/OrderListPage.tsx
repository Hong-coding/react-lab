import {
  ORDER_STATUS_LABEL,
  ORDER_STATUSES,
  orderListQuerySchema,
  type OrderStatus,
  type OrderSummary,
} from '@react-lab/shared';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router';
import { useInView } from '@/shared/hooks/useInView';
import { formatDateTime, formatWon } from '@/shared/lib/format';
import { Empty, ErrorView, Loading } from '@/shared/ui/feedback';
import styles from './OrderListPage.module.css';
import { orderListQuery } from './orderQueries';
import { StatusBadge } from './StatusBadge';

export function OrderListPage() {
  const [params, setParams] = useSearchParams();
  const { status } = orderListQuerySchema.parse(Object.fromEntries(params));
  const orders = useInfiniteQuery(orderListQuery(status));
  const bottom = useInView<HTMLDivElement>(
    () => void orders.fetchNextPage(),
    // 실패한 채로 계속 부르지 않게, 오류가 나면 멈추고 버튼으로 다시 하게 합니다.
    orders.hasNextPage && !orders.isFetchingNextPage && !orders.isFetchNextPageError,
  );

  const select = (next: OrderStatus | undefined) => setParams(next ? { status: next } : {});
  const list = orders.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <div className="stack">
      <title>주문 · 한빛 카페</title>
      <h1>주문</h1>
      <div className="row" role="group" aria-label="주문 상태">
        {[undefined, ...ORDER_STATUSES].map((s) => (
          <button
            key={s ?? 'all'}
            type="button"
            className="btn"
            aria-pressed={status === s}
            onClick={() => select(s)}
          >
            {s ? ORDER_STATUS_LABEL[s] : '전체'}
          </button>
        ))}
      </div>

      {orders.isPending ? (
        <Loading label="주문을 불러오는 중입니다" />
      ) : orders.isError && list.length === 0 ? (
        <ErrorView error={orders.error} onRetry={() => void orders.refetch()} />
      ) : list.length === 0 ? (
        <Empty title="해당하는 주문이 없습니다" />
      ) : (
        <>
          <ul className={styles.list}>
            {list.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ul>
          <div ref={bottom} className={styles.more}>
            {orders.isFetchingNextPage
              ? '더 불러오는 중입니다'
              : orders.hasNextPage && (
                  <button type="button" className="btn" onClick={() => void orders.fetchNextPage()}>
                    더 보기
                  </button>
                )}
            {!orders.hasNextPage && `주문 ${list.length}건을 모두 봤습니다`}
          </div>
        </>
      )}
    </div>
  );
}

function OrderRow({ order }: { order: OrderSummary }) {
  return (
    <li>
      <Link to={`/orders/${order.id}`} className={styles.row}>
        <span>
          <strong className="num">{order.orderNo}</strong> {order.customerName}
        </span>
        <span className={styles.items}>
          {order.firstItemName}
          {order.itemCount > 1 && ` 외 ${order.itemCount - 1}종`}
        </span>
        <span className="num">{formatWon(order.total)}</span>
        <span className="num soft">{formatDateTime(order.createdAt)}</span>
        <StatusBadge status={order.status} />
      </Link>
    </li>
  );
}
