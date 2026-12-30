package lab.cafe.dev;

import java.util.List;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import lab.cafe.auth.AuthService;
import lab.cafe.auth.TokenCookies;
import lab.cafe.auth.User;
import lab.cafe.order.OrderCreateInput;
import lab.cafe.order.OrderDetail;
import lab.cafe.order.OrderService;
import lab.cafe.product.Product;
import lab.cafe.product.ProductQuery;
import lab.cafe.product.ProductService;
import lab.cafe.product.ProductSort;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** 학습 도구가 부르는 주소입니다. 운영에서는 이 클래스가 만들어지지 않아 주소 자체가 없습니다. */
@RestController
@RequestMapping("/api/dev")
@Profile("dev")
class DevController {

    private final AuthService auth;
    private final OrderService orders;
    private final ProductService products;

    DevController(AuthService auth, OrderService orders, ProductService products) {
        this.auth = auth;
        this.orders = orders;
        this.products = products;
    }

    @PostMapping("/expire-access")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void expireAccess(@CookieValue(TokenCookies.ACCESS) String token) {
        auth.expireAccess(token);
    }

    /** 다른 단말에서 주문이 들어온 것처럼 만듭니다. */
    @PostMapping("/simulate-order")
    ResponseEntity<OrderDetail> simulateOrder(@AuthenticationPrincipal User user) {
        List<Product> onSale = products.list(
                new ProductQuery("", "", ProductSort.NEWEST, true, 1, 60), user.id()).items();
        if (onSale.isEmpty()) {
            return ResponseEntity.noContent().build();
        }
        Product picked = onSale.get(ThreadLocalRandom.current().nextInt(onSale.size()));
        OrderCreateInput input = new OrderCreateInput(UUID.randomUUID(), "다른 단말", "",
                List.of(new OrderCreateInput.Line(picked.id(), 1)));
        return ResponseEntity.status(HttpStatus.CREATED).body(orders.create(input, user.id()).order());
    }
}
