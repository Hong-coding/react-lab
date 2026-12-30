package lab.cafe.order;

import jakarta.validation.constraints.NotNull;

public record OrderStatusInput(@NotNull(message = "바꿀 상태를 골라 주세요.") OrderStatus status) {
}
