package lab.cafe.common;

import java.util.List;

/** 페이지 번호 방식입니다. 전체 개수를 알아야 "3 / 7쪽"을 그릴 수 있습니다. */
public record Page<T>(List<T> items, long total, int page, int pageSize, int totalPages) {

    public static <T> Page<T> of(List<T> items, long total, int page, int pageSize) {
        int totalPages = (int) Math.max(1, Math.ceilDiv(total, (long) pageSize));
        return new Page<>(items, total, page, pageSize, totalPages);
    }
}
