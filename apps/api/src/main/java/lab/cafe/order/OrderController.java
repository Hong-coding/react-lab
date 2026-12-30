package lab.cafe.order;

import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lab.cafe.auth.User;
import lab.cafe.common.QueryValues;
import org.jspecify.annotations.Nullable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api/orders")
class OrderController {

    private final OrderService orders;
    private final OrderStream stream;

    OrderController(OrderService orders, OrderStream stream) {
        this.orders = orders;
        this.stream = stream;
    }

    @GetMapping
    OrderPage list(
            @Parameter(schema = @Schema(implementation = OrderStatus.class))
            @RequestParam(required = false) @Nullable String status,
            @RequestParam(required = false) @Nullable String cursor,
            @RequestParam(required = false) @Nullable String limit) {
        return orders.list(
                OrderStatus.of(status),
                QueryValues.between(cursor, 1, Integer.MAX_VALUE, 0),
                QueryValues.between(limit, 1, 50, 15));
    }

    @PostMapping
    ResponseEntity<OrderDetail> create(@Valid @RequestBody OrderCreateInput input,
            @AuthenticationPrincipal User user) {
        OrderService.CreateResult result = orders.create(input, user.id());
        return ResponseEntity.status(result.created() ? HttpStatus.CREATED : HttpStatus.OK).body(result.order());
    }

    /** 연결을 닫지 않고 두었다가 새 소식이 있을 때마다 이어서 보냅니다(SSE). */
    @ApiResponse(responseCode = "200", content = @Content(schema = @Schema(implementation = OrderEvent.class)))
    @GetMapping(path = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    SseEmitter stream(HttpServletResponse response) {
        // Nginx가 모아서 보내려고 붙잡아 두지 않게 합니다.
        response.setHeader("X-Accel-Buffering", "no");
        return stream.connect();
    }

    @GetMapping("/{id}")
    OrderDetail get(@PathVariable long id) {
        return orders.get(id);
    }

    @PatchMapping("/{id}/status")
    OrderDetail changeStatus(@PathVariable long id, @Valid @RequestBody OrderStatusInput input,
            @AuthenticationPrincipal User user) {
        return orders.changeStatus(id, input.status(), user.id());
    }
}
