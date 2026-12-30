package lab.cafe.auth;

import com.fasterxml.jackson.annotation.JsonValue;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(enumAsRef = true)
public enum Role {
    STAFF("staff"),
    ADMIN("admin");

    private final String code;

    Role(String code) {
        this.code = code;
    }

    /** DB에는 이름(ADMIN)으로, JSON에는 화면이 쓰는 소문자(admin)로 나갑니다. */
    @JsonValue
    public String code() {
        return code;
    }
}
