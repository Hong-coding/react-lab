package lab.cafe.order;

import java.time.Clock;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lab.cafe.common.AppException;
import lab.cafe.product.Product;
import lab.cafe.product.ProductMapper;
import lab.cafe.product.ProductService;
import org.jspecify.annotations.Nullable;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {

    /** @param created 새로 만들었으면 true, 같은 요청이라 예전 것을 돌려줬으면 false */
    public record CreateResult(OrderDetail order, boolean created) {
    }

    private final OrderMapper orders;
    private final ProductMapper products;
    private final ApplicationEventPublisher events;
    private final Clock clock;

    OrderService(OrderMapper orders, ProductMapper products, ApplicationEventPublisher events, Clock clock) {
        this.orders = orders;
        this.products = products;
        this.events = events;
        this.clock = clock;
    }

    /** 다음 쪽이 있는지 알아내려고 한 건 더 읽습니다. 전체 개수를 세지 않아 빠릅니다. */
    public OrderPage list(@Nullable OrderStatus status, int cursor, int limit) {
        List<OrderSummary> rows = orders.list(status, cursor, limit + 1);
        if (rows.size() <= limit) {
            return new OrderPage(rows, null);
        }
        List<OrderSummary> items = rows.subList(0, limit);
        return new OrderPage(items, items.getLast().id());
    }

    public OrderDetail get(long id) {
        OrderSummary summary = orders.findSummary(id);
        OrderDetail.Extra extra = orders.findExtra(id);
        if (summary == null || extra == null) {
            throw AppException.notFound("주문");
        }
        return OrderDetail.of(summary, extra, orders.items(id), orders.logs(id));
    }

    /** @Transactional이라 중간에 오류가 나면 전부 없던 일이 됩니다. 주문만 있고 품목이 없는 상태를 막습니다. */
    @Transactional
    public CreateResult create(OrderCreateInput input, long userId) {
        // 응답이 유실돼 화면이 같은 주문을 다시 보냈다면, 새로 만들지 않고 처음 만든 것을 돌려줍니다.
        Long existing = orders.findIdByRequest(input.clientRequestId());
        if (existing != null) {
            return new CreateResult(get(existing), false);
        }

        List<NewOrder.Item> items = mergeSameProduct(input.items()).entrySet().stream()
                .map(line -> toItem(line.getKey(), line.getValue()))
                .toList();
        Instant now = clock.instant();
        NewOrder order = new NewOrder("H%05d".formatted(orders.nextOrderNo()), input, items, userId, now);
        orders.insert(order);
        orders.insertItems(order);
        orders.insertLog(order.id(), null, OrderStatus.RECEIVED, userId, now);

        OrderDetail saved = get(order.id());
        events.publishEvent(new OrderEvent(OrderEvent.Type.CREATED, saved.toSummary()));
        return new CreateResult(saved, true);
    }

    @Transactional
    public OrderDetail changeStatus(long id, OrderStatus to, long userId) {
        OrderStatus from = get(id).status();
        if (!from.next().contains(to)) {
            throw AppException.conflict("%s 상태에서는 %s(으)로 바꿀 수 없습니다.".formatted(from.label(), to.label()));
        }
        if (orders.updateStatus(id, from, to) == 0) {
            throw AppException.conflict("다른 사람이 먼저 상태를 바꿨습니다.");
        }
        orders.insertLog(id, from, to, userId, clock.instant());
        OrderDetail updated = get(id);
        events.publishEvent(new OrderEvent(OrderEvent.Type.STATUS_CHANGED, updated.toSummary()));
        return updated;
    }

    private NewOrder.Item toItem(long productId, int quantity) {
        Product product = products.find(productId, ProductService.GUEST);
        if (product == null) {
            throw AppException.invalidField("items", "판매하지 않는 상품이 들어 있습니다.");
        }
        if (product.soldOut()) {
            throw AppException.conflict(product.name() + "은(는) 품절됐습니다.");
        }
        // 가격은 화면이 보낸 값이 아니라 DB의 값을 씁니다.
        return new NewOrder.Item(productId, product.name(), product.price(), quantity);
    }

    private static Map<Long, Integer> mergeSameProduct(List<OrderCreateInput.Line> lines) {
        Map<Long, Integer> merged = new LinkedHashMap<>();
        lines.forEach(line -> merged.merge(line.productId(), line.quantity(), Integer::sum));
        return merged;
    }
}
