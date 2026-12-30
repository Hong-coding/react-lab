import { NEXT_STATUSES, ORDER_STATUS_LABEL, type OrderDetail } from '@react-lab/shared';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { NotFoundPage } from '@/app/RouteErrorPage';
import { ApiError } from '@/shared/api/client';
import { formatDateTime, formatWon } from '@/shared/lib/format';
import { ErrorView, Loading } from '@/shared/ui/feedback';
import { orderQuery, useChangeStatus } from './orderQueries';
import { StatusBadge } from './StatusBadge';

export function OrderDetailPage() {
  const { orderId } = useParams();
  const { data: order, isPending, error, refetch } = useQuery(orderQuery(Number(orderId)));

  if (isPending) return <Loading />;
  if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
    return <NotFoundPage />;
  }
  if (error) return <ErrorView error={error} onRetry={() => void refetch()} />;

  return (
    <div className="stack">
      <title>{`${order.orderNo} · 한빛 카페`}</title>
      <Link to="/orders">주문 목록</Link>
      <div className="row between">
        <h1>
          {order.orderNo} · {order.customerName}
        </h1>
        <StatusBadge status={order.status} />
      </div>
      <StatusActions order={order} />

      <section className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>상품</th>
              <th>단가</th>
              <th>수량</th>
              <th>금액</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id}>
                <td>{item.productName}</td>
                <td className="num">{formatWon(item.unitPrice)}</td>
                <td className="num">{item.quantity}</td>
                <td className="num">{formatWon(item.unitPrice * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th colSpan={3}>합계</th>
              <td className="num">
                <strong>{formatWon(order.total)}</strong>
              </td>
            </tr>
          </tfoot>
        </table>
        {order.memo && <p>요청 사항: {order.memo}</p>}
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>진행 기록</h2>
        <ol>
          {order.logs.map((log) => (
            <li key={log.id}>
              {ORDER_STATUS_LABEL[log.toStatus]}{' '}
              <span className="soft num">
                {formatDateTime(log.changedAt)} · {log.changedBy}
              </span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function StatusActions({ order }: { order: OrderDetail }) {
  const change = useChangeStatus(order.id);
  // 어떤 버튼을 보일지는 서버와 함께 쓰는 표에서 나옵니다. 조건문을 화면에 따로 적지 않습니다.
  const next = NEXT_STATUSES[order.status];
  if (next.length === 0) return null;
  return (
    <div className="row">
      {next.map((status) => (
        <button
          key={status}
          type="button"
          className={status === 'cancelled' ? 'btn btn-danger' : 'btn btn-primary'}
          disabled={change.isPending}
          onClick={() => change.mutate(status)}
        >
          {status === 'cancelled' ? '주문 취소' : `${ORDER_STATUS_LABEL[status]}(으)로 변경`}
        </button>
      ))}
      {change.isError && (
        <span role="alert" style={{ color: 'var(--danger)' }}>
          {change.error.message}
        </span>
      )}
    </div>
  );
}
