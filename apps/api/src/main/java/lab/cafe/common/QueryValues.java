package lab.cafe.common;

import org.jspecify.annotations.Nullable;

/**
 * 주소의 쿼리스트링을 읽습니다. 이상한 값이면 오류 대신 기본값을 씁니다.
 * 주소를 손으로 고쳐 넣었다고 화면이 깨지면 안 되기 때문입니다. 저장하는 요청(본문)은 이렇게 봐주지 않습니다.
 */
public final class QueryValues {

    private QueryValues() {
    }

    public static int between(@Nullable String text, int min, int max, int fallback) {
        try {
            int value = Integer.parseInt(text == null ? "" : text);
            return value >= min && value <= max ? value : fallback;
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    public static String text(@Nullable String text, int max) {
        String value = text == null ? "" : text.strip();
        return value.length() <= max ? value : "";
    }
}
