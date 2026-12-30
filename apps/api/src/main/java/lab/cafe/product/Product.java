package lab.cafe.product;

import java.time.Instant;
import org.jspecify.annotations.Nullable;

/**
 * @param liked   로그인한 사용자의 즐겨찾기 여부. 로그인하지 않았으면 항상 false입니다.
 * @param version 수정할 때마다 1씩 오릅니다. 동시에 고친 사람이 있는지 이 값으로 알아냅니다.
 */
public record Product(
        long id,
        String name,
        long categoryId,
        String categorySlug,
        String categoryName,
        int price,
        String description,
        @Nullable String imageUrl,
        boolean soldOut,
        boolean liked,
        int version,
        Instant updatedAt) {
}
