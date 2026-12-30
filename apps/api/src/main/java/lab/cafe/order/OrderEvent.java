package lab.cafe.order;

import com.fasterxml.jackson.annotation.JsonValue;

/** 화면에 SSE로 흘려보내는 알림입니다. */
public record OrderEvent(Type type, OrderSummary order) {

    public enum Type {
        CREATED("order-created"),
        STATUS_CHANGED("order-status");

        private final String code;

        Type(String code) {
            this.code = code;
        }

        @JsonValue
        public String code() {
            return code;
        }
    }
}
