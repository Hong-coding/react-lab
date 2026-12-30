import { ORDER_STATUS_LABEL, type OrderEvent } from '@react-lab/shared';
import { useQueryClient } from '@tanstack/react-query';
import { showToast } from '@/shared/ui/toast';
import { orderKeys } from './orderQueries';
import { useOrderStream } from './useOrderStream';

/**
 * 서버가 보내는 주문 소식을 듣습니다. 화면에는 아무것도 그리지 않습니다.
 * 받은 내용으로 목록을 직접 고치지 않고 "오래됐다"고만 표시합니다.
 * 정렬·필터·쪽을 여기서 흉내 내면 서버와 어긋나기 쉽기 때문입니다.
 */
export function OrderNotifier() {
  const queryClient = useQueryClient();
  useOrderStream((event: OrderEvent) => {
    void queryClient.invalidateQueries({ queryKey: orderKeys.all });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    const { orderNo, status, customerName } = event.order;
    showToast(
      event.type === 'order-created'
        ? `새 주문 ${orderNo} · ${customerName}`
        : `${orderNo} ${ORDER_STATUS_LABEL[status]}`,
    );
  });
  return null;
}
