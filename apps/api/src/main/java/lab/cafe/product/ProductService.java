package lab.cafe.product;

import java.time.Clock;
import java.util.List;
import lab.cafe.common.AppException;
import lab.cafe.common.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 업무 규칙이 사는 곳입니다. 주소나 쿠키 같은 HTTP 이야기는 컨트롤러에, SQL은 매퍼에 둡니다. */
@Service
public class ProductService {

    /** 로그인하지 않은 손님입니다. 이 번호를 가진 사용자는 없으므로 즐겨찾기가 항상 false로 나옵니다. */
    public static final long GUEST = 0;

    private final ProductMapper products;
    private final Clock clock;

    ProductService(ProductMapper products, Clock clock) {
        this.products = products;
        this.clock = clock;
    }

    public List<Category> categories() {
        return products.categories();
    }

    public Page<Product> list(ProductQuery query, long userId) {
        return Page.of(products.list(query, userId), products.count(query), query.page(), query.pageSize());
    }

    public Product get(long id, long userId) {
        Product product = products.find(id, userId);
        if (product == null) {
            throw AppException.notFound("상품");
        }
        return product;
    }

    @Transactional
    public Product create(ProductInput input, long userId) {
        checkCategory(input);
        var created = new ProductMapper.NewProduct(input, clock.instant());
        products.insert(created);
        return get(created.id(), userId);
    }

    @Transactional
    public Product update(long id, ProductInput input, long userId) {
        if (input.version() == null) {
            throw AppException.invalidField("version", "수정하던 상품의 버전이 필요합니다.");
        }
        get(id, userId);
        checkCategory(input);
        if (products.update(id, input, clock.instant()) == 0) {
            throw AppException.conflict("다른 사람이 먼저 수정했습니다. 새로 불러온 뒤 다시 고쳐 주세요.");
        }
        return get(id, userId);
    }

    public void remove(long id) {
        if (products.softDelete(id) == 0) {
            throw AppException.notFound("상품");
        }
    }

    @Transactional
    public Product setLike(long userId, long productId, boolean liked) {
        get(productId, userId);
        if (liked) {
            products.like(userId, productId);
        } else {
            products.unlike(userId, productId);
        }
        return get(productId, userId);
    }

    private void checkCategory(ProductInput input) {
        if (!products.hasCategory(input.categoryId())) {
            throw AppException.invalidField("categoryId", "없는 분류입니다.");
        }
    }
}
