package lab.cafe.order;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.jspecify.annotations.Nullable;

@Mapper
interface OrderMapper {

    List<OrderSummary> list(@Param("status") @Nullable OrderStatus status, @Param("cursor") int cursor,
            @Param("limit") int limit);

    @Nullable OrderSummary findSummary(long id);

    OrderDetail.@Nullable Extra findExtra(long id);

    List<OrderItem> items(long orderId);

    List<OrderStatusLog> logs(long orderId);

    @Nullable Long findIdByRequest(UUID clientRequestId);

    long nextOrderNo();

    void insert(NewOrder order);

    void insertItems(NewOrder order);

    int updateStatus(@Param("id") long id, @Param("from") OrderStatus from, @Param("to") OrderStatus to);

    void insertLog(@Param("orderId") long orderId, @Param("from") @Nullable OrderStatus from,
            @Param("to") OrderStatus to, @Param("userId") long userId, @Param("at") Instant at);
}
