import { Link, useParams } from 'react-router';
import { RouterSandbox } from '../../ui/RouterSandbox';

const ORDERS = [
  { id: 1, name: '하늘', items: '아메리카노' },
  { id: 2, name: '바다', items: '카페라떼, 소금빵' },
  { id: 3, name: '구름', items: '유자차' },
];

export default function Demo() {
  return (
    <RouterSandbox
      start="/orders/1"
      routes={[{ path: '/orders/:orderId', element: <OrderPage /> }]}
    />
  );
}

function OrderPage() {
  // 주소의 값은 string | undefined 입니다.
  const { orderId } = useParams();
  const order = ORDERS.find((o) => o.id === Number(orderId));

  return (
    <div className="stack">
      <div className="row">
        {ORDERS.map((o) => (
          <Link key={o.id} className="btn" to={`/orders/${o.id}`}>
            {o.id}번
          </Link>
        ))}
        <Link className="btn" to="/orders/99">
          99번
        </Link>
      </div>
      {order ? (
        <p style={{ margin: 0 }}>
          {order.name} 님: {order.items}
        </p>
      ) : (
        <p style={{ margin: 0 }}>없는 주문입니다.</p>
      )}
    </div>
  );
}
