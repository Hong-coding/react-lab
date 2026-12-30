package lab.cafe.common;

import java.util.Map;
import org.springframework.http.HttpStatus;

/** 서비스가 던지면 ApiExceptionHandler가 이 정보로 응답을 만듭니다. */
public class AppException extends RuntimeException {

    private final HttpStatus status;
    private final ApiErrorCode code;
    private final Map<String, String> fields;

    public AppException(HttpStatus status, ApiErrorCode code, String message) {
        this(status, code, message, Map.of());
    }

    public AppException(HttpStatus status, ApiErrorCode code, String message, Map<String, String> fields) {
        super(message);
        this.status = status;
        this.code = code;
        this.fields = fields;
    }

    public static AppException invalid(String message) {
        return new AppException(HttpStatus.BAD_REQUEST, ApiErrorCode.VALIDATION, message);
    }

    public static AppException invalidField(String field, String message) {
        return new AppException(HttpStatus.BAD_REQUEST, ApiErrorCode.VALIDATION,
                "입력한 내용을 확인해 주세요.", Map.of(field, message));
    }

    public static AppException unauthenticated(String message) {
        return new AppException(HttpStatus.UNAUTHORIZED, ApiErrorCode.UNAUTHENTICATED, message);
    }

    public static AppException notFound(String what) {
        return new AppException(HttpStatus.NOT_FOUND, ApiErrorCode.NOT_FOUND, what + " 정보를 찾을 수 없습니다.");
    }

    public static AppException conflict(String message) {
        return new AppException(HttpStatus.CONFLICT, ApiErrorCode.CONFLICT, message);
    }

    public HttpStatus status() {
        return status;
    }

    public ApiErrorBody body() {
        return ApiErrorBody.of(code, getMessage(), fields);
    }
}
