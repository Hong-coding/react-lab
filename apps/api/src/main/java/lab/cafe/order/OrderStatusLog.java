package lab.cafe.order;

import java.time.Instant;
import org.jspecify.annotations.Nullable;

/** @param fromStatus 처음 접수된 기록에는 이전 상태가 없습니다. */
public record OrderStatusLog(
        long id,
        @Nullable OrderStatus fromStatus,
        OrderStatus toStatus,
        String changedBy,
        Instant changedAt) {
}
