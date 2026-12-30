package lab.cafe.product;

import com.fasterxml.jackson.annotation.JsonValue;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.Arrays;
import org.jspecify.annotations.Nullable;

@Schema(enumAsRef = true)
public enum ProductSort {
    NEWEST("newest"),
    NAME("name"),
    PRICE_ASC("price-asc"),
    PRICE_DESC("price-desc");

    private final String code;

    ProductSort(String code) {
        this.code = code;
    }

    @JsonValue
    public String code() {
        return code;
    }

    /** 정해 둔 것 중에서만 고릅니다. 받은 글자를 SQL에 그대로 붙이지 않으므로 인젝션이 될 수 없습니다. */
    static ProductSort of(@Nullable String code) {
        return Arrays.stream(values()).filter(s -> s.code.equals(code)).findFirst().orElse(NEWEST);
    }
}
