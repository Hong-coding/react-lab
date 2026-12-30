package lab.cafe.order;

import java.time.Instant;
import java.util.List;

/** @param nextStatuses 지금 바꿀 수 있는 상태. 화면은 이 목록으로 버튼을 그립니다. */
public record OrderDetail(
        long id,
        String orderNo,
        OrderStatus status,
        String customerName,
        int total,
        int itemCount,
        String firstItemName,
        Instant createdAt,
        String memo,
        String createdBy,
        List<OrderStatus> nextStatuses,
        List<OrderItem> items,
        List<OrderStatusLog> logs) {

    record Extra(String memo, String createdBy) {
    }

    static OrderDetail of(OrderSummary s, Extra extra, List<OrderItem> items, List<OrderStatusLog> logs) {
        return new OrderDetail(s.id(), s.orderNo(), s.status(), s.customerName(), s.total(), s.itemCount(),
                s.firstItemName(), s.createdAt(), extra.memo(), extra.createdBy(), s.status().next(), items, logs);
    }

    OrderSummary toSummary() {
        return new OrderSummary(id, orderNo, status, customerName, total, itemCount, firstItemName, createdAt);
    }
}
