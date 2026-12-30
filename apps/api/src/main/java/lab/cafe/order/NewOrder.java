package lab.cafe.order;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** 저장할 주문입니다. DB가 정한 번호를 돌려받아야 해서 record가 아닌 보통 클래스입니다. */
class NewOrder {

    record Item(long productId, String productName, int unitPrice, int quantity) {
    }

    private Long id;
    private final String orderNo;
    private final UUID clientRequestId;
    private final String customerName;
    private final String memo;
    private final int total;
    private final long createdBy;
    private final Instant createdAt;
    private final List<Item> items;

    NewOrder(String orderNo, OrderCreateInput input, List<Item> items, long createdBy, Instant createdAt) {
        this.orderNo = orderNo;
        this.clientRequestId = input.clientRequestId();
        this.customerName = input.customerName();
        this.memo = input.memo();
        this.total = items.stream().mapToInt(i -> i.unitPrice() * i.quantity()).sum();
        this.createdBy = createdBy;
        this.createdAt = createdAt;
        this.items = items;
    }

    long id() {
        return id;
    }
}
