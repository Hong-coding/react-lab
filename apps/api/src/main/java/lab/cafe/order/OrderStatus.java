package lab.cafe.order;

import com.fasterxml.jackson.annotation.JsonValue;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.Arrays;
import java.util.List;
import org.jspecify.annotations.Nullable;

@Schema(enumAsRef = true)
public enum OrderStatus {
    RECEIVED("received", "접수"),
    MAKING("making", "제조 중"),
    READY("ready", "준비 완료"),
    COMPLETED("completed", "전달 완료"),
    CANCELLED("cancelled", "취소");

    private final String code;
    private final String label;

    OrderStatus(String code, String label) {
        this.code = code;
        this.label = label;
    }

    @JsonValue
    public String code() {
        return code;
    }

    public String label() {
        return label;
    }

    /**
     * 어떤 상태에서 어떤 상태로 갈 수 있는지를 여기 한 곳에만 적습니다.
     * 주문 상세 응답의 nextStatuses로 화면에도 보내므로, 화면은 규칙을 몰라도 알맞은 버튼을 그립니다.
     */
    public List<OrderStatus> next() {
        return switch (this) {
            case RECEIVED -> List.of(MAKING, CANCELLED);
            case MAKING -> List.of(READY, CANCELLED);
            case READY -> List.of(COMPLETED);
            case COMPLETED, CANCELLED -> List.of();
        };
    }

    static @Nullable OrderStatus of(@Nullable String code) {
        return Arrays.stream(values()).filter(s -> s.code.equals(code)).findFirst().orElse(null);
    }
}
