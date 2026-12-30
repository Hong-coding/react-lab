package lab.cafe.order;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;

/**
 * 가격은 받지 않습니다. 화면이 보낸 금액을 믿으면 0원 주문을 만들 수 있습니다.
 *
 * @param clientRequestId 같은 주문이 두 번 전송돼도 한 번만 만들어지게 하는 표식. 화면이 만들어 보냅니다.
 */
public record OrderCreateInput(
        @NotNull(message = "요청 번호가 필요합니다.")
        UUID clientRequestId,

        @NotBlank(message = "부를 이름을 입력해 주세요.")
        @Size(max = 20, message = "20자까지 쓸 수 있습니다.")
        String customerName,

        @NotNull(message = "요청 사항이 없으면 빈 글자를 보내 주세요.")
        @Size(max = 100, message = "100자까지 쓸 수 있습니다.")
        String memo,

        @NotEmpty(message = "상품을 하나 이상 담아 주세요.")
        @Size(max = 30, message = "한 번에 30종류까지 주문할 수 있습니다.")
        List<@Valid @NotNull(message = "빈 항목이 있습니다.") Line> items) {

    public OrderCreateInput {
        customerName = customerName == null ? null : customerName.strip();
        memo = memo == null ? null : memo.strip();
    }

    @Schema(name = "OrderLine")
    public record Line(
            @NotNull(message = "상품 번호가 필요합니다.")
            Long productId,

            @NotNull(message = "수량이 필요합니다.")
            @Min(value = 1, message = "한 개 이상이어야 합니다.")
            @Max(value = 20, message = "20개까지 주문할 수 있습니다.")
            Integer quantity) {
    }
}
