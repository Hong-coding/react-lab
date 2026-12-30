package lab.cafe.product;

import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import java.util.List;
import lab.cafe.auth.User;
import lab.cafe.common.Page;
import lab.cafe.common.QueryValues;
import org.jspecify.annotations.Nullable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * 컨트롤러는 "꺼내고, 검사하고, 넘기고, 돌려주는" 일만 합니다. 규칙은 서비스에 둡니다.
 * 누가 부를 수 있는지는 SecurityConfig의 표에 있습니다.
 */
@RestController
@RequestMapping("/api")
class ProductController {

    private final ProductService products;

    ProductController(ProductService products) {
        this.products = products;
    }

    @GetMapping("/categories")
    List<Category> categories() {
        return products.categories();
    }

    @GetMapping("/products")
    Page<Product> list(
            @RequestParam(required = false) @Nullable String q,
            @RequestParam(required = false) @Nullable String category,
            @Parameter(schema = @Schema(implementation = ProductSort.class))
            @RequestParam(required = false) @Nullable String sort,
            @RequestParam(required = false) @Nullable String available,
            @RequestParam(required = false) @Nullable String page,
            @RequestParam(required = false) @Nullable String pageSize,
            @AuthenticationPrincipal @Nullable User user) {
        // 정수로 바로 받으면 ?page=abc에서 400이 납니다. 글자로 받아 이상한 값은 기본값으로 바꿉니다.
        ProductQuery query = new ProductQuery(
                QueryValues.text(q, 50),
                QueryValues.text(category, 30),
                ProductSort.of(sort),
                "true".equals(available),
                QueryValues.between(page, 1, 10_000, 1),
                QueryValues.between(pageSize, 1, 60, 12));
        return products.list(query, idOf(user));
    }

    @GetMapping("/products/{id}")
    Product get(@PathVariable long id, @AuthenticationPrincipal @Nullable User user) {
        return products.get(id, idOf(user));
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    Product create(@Valid @RequestBody ProductInput input, @AuthenticationPrincipal User user) {
        return products.create(input, user.id());
    }

    @PutMapping("/products/{id}")
    Product update(@PathVariable long id, @Valid @RequestBody ProductInput input,
            @AuthenticationPrincipal User user) {
        return products.update(id, input, user.id());
    }

    @DeleteMapping("/products/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void remove(@PathVariable long id) {
        products.remove(id);
    }

    @PutMapping("/products/{id}/like")
    Product like(@PathVariable long id, @AuthenticationPrincipal User user) {
        return products.setLike(user.id(), id, true);
    }

    @DeleteMapping("/products/{id}/like")
    Product unlike(@PathVariable long id, @AuthenticationPrincipal User user) {
        return products.setLike(user.id(), id, false);
    }

    private static long idOf(@Nullable User user) {
        return user == null ? ProductService.GUEST : user.id();
    }
}
