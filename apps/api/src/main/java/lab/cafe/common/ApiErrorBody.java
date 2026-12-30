package lab.cafe.common;

import java.util.Map;

/** 오류 응답은 모양을 하나로 고정합니다. 화면이 API마다 다르게 해석하지 않아도 되기 때문입니다. */
public record ApiErrorBody(ApiErrorDetail error) {

    public static ApiErrorBody of(ApiErrorCode code, String message, Map<String, String> fields) {
        return new ApiErrorBody(new ApiErrorDetail(code, message, fields));
    }

    /** @param fields 폼의 어느 칸이 잘못됐는지. 화면이 해당 입력 옆에 메시지를 붙일 때 씁니다. */
    public record ApiErrorDetail(ApiErrorCode code, String message, Map<String, String> fields) {
    }
}
