package lab.cafe.order;

import java.util.List;
import org.jspecify.annotations.Nullable;

/** 커서 방식입니다. 무한 스크롤 도중 새 주문이 끼어들어도 같은 줄이 두 번 나오지 않습니다. */
public record OrderPage(List<OrderSummary> items, @Nullable Long nextCursor) {
}
