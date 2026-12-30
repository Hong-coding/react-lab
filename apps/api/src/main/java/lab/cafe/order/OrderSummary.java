package lab.cafe.order;

import java.time.Instant;

/** @param firstItemName 목록에서 "아메리카노 외 2건"을 그릴 때 씁니다. */
public record OrderSummary(
        long id,
        String orderNo,
        OrderStatus status,
        String customerName,
        int total,
        int itemCount,
        String firstItemName,
        Instant createdAt) {
}
