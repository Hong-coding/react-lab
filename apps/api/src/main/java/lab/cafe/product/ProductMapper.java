package lab.cafe.product;

import java.time.Instant;
import java.util.List;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.jspecify.annotations.Nullable;

/** SQL은 resources/mapper/ProductMapper.xml에 있습니다. 메서드 이름과 XML의 id가 짝입니다. */
@Mapper
public interface ProductMapper {

    List<Category> categories();

    boolean hasCategory(long id);

    long count(ProductQuery query);

    List<Product> list(@Param("query") ProductQuery query, @Param("userId") long userId);

    @Nullable Product find(@Param("id") long id, @Param("userId") long userId);

    void insert(NewProduct product);

    int update(@Param("id") long id, @Param("input") ProductInput input, @Param("now") Instant now);

    int softDelete(long id);

    void like(@Param("userId") long userId, @Param("productId") long productId);

    void unlike(@Param("userId") long userId, @Param("productId") long productId);

    /** record는 값을 바꿀 수 없어, DB가 정한 번호를 돌려받을 자리만 보통 클래스로 둡니다. */
    class NewProduct {
        private Long id;
        private final ProductInput input;
        private final Instant now;

        NewProduct(ProductInput input, Instant now) {
            this.input = input;
            this.now = now;
        }

        long id() {
            return id;
        }
    }
}
