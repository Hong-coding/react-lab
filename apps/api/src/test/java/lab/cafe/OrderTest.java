package lab.cafe;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;

@ApiTest
@DisplayName("주문")
class OrderTest {

    @Autowired
    Browsers browsers;

    @Autowired
    JdbcClient db;

    @BeforeEach
    void reset() {
        browsers.resetData();
    }

    private static Map<String, Object> newOrder() {
        return Map.of(
                "clientRequestId", UUID.randomUUID(),
                "customerName", "하늘",
                "memo", "",
                "items", List.of(
                        Map.of("productId", 1, "quantity", 2),
                        Map.of("productId", 3, "quantity", 1)),
                // 서버는 이 값을 받지 않습니다.
                "total", 1);
    }

    private int orderCount() {
        return db.sql("SELECT COUNT(*) FROM orders").query(Integer.class).single();
    }

    @Test
    @DisplayName("금액은 서버가 계산하고 화면이 보낸 금액은 무시한다")
    void total() throws Exception {
        var order = browsers.loginAs("STAFF").post("/api/orders", newOrder()).expect(201).body();
        assertThat(order.get("total").asInt()).isEqualTo(4000 * 2 + 4800);
        assertThat(order.get("status").asString()).isEqualTo("received");
        assertThat(order.get("itemCount").asInt()).isEqualTo(2);
        assertThat(order.get("nextStatuses").valueStream().map(s -> s.asString()))
                .containsExactly("making", "cancelled");
    }

    @Test
    @DisplayName("같은 요청을 두 번 보내도 주문은 하나다")
    void sameRequest() throws Exception {
        var staff = browsers.loginAs("STAFF");
        var body = newOrder();
        var first = staff.post("/api/orders", body).expect(201).body();
        var second = staff.post("/api/orders", body).expect(200).body();
        assertThat(second.get("id")).isEqualTo(first.get("id"));
    }

    @Test
    @DisplayName("품절 상품이 섞이면 전체를 저장하지 않는다")
    void soldOut() throws Exception {
        var staff = browsers.loginAs("STAFF");
        int before = orderCount();
        db.sql("UPDATE products SET sold_out = TRUE WHERE id = 3").update();
        staff.post("/api/orders", newOrder()).expect(409);
        assertThat(orderCount()).isEqualTo(before);
    }

    @Test
    @DisplayName("수량과 품목 수의 한계를 넘으면 거절한다")
    void limits() throws Exception {
        var staff = browsers.loginAs("STAFF");
        for (var items : List.of(List.of(), List.of(Map.of("productId", 1, "quantity", 21)),
                List.of(Map.of("productId", 1)), List.of(Map.of("productId", 999, "quantity", 1)))) {
            staff.post("/api/orders", Map.of("clientRequestId", UUID.randomUUID(), "customerName", "하늘",
                    "memo", "", "items", items)).expect(400);
        }
    }

    @Test
    @DisplayName("정해진 순서로만 상태가 바뀌고 이력이 남는다")
    void status() throws Exception {
        var staff = browsers.loginAs("STAFF");
        String url = "/api/orders/" + staff.post("/api/orders", newOrder()).body().get("id").asLong() + "/status";
        staff.patch(url, Map.of("status", "completed")).expect(409);
        staff.patch(url, Map.of("status", "making")).expect(200);
        staff.patch(url, Map.of("status", "making")).expect(409);
        staff.patch(url, Map.of("status", "없는 상태")).expect(400);
        var ready = staff.patch(url, Map.of("status", "ready")).expect(200).body();
        assertThat(ready.get("logs").valueStream().map(l -> l.get("toStatus").asString()))
                .containsExactly("received", "making", "ready");
    }

    @Test
    @DisplayName("커서로 끝까지 넘겨도 겹치거나 빠지는 주문이 없다")
    void cursor() throws Exception {
        var staff = browsers.loginAs("STAFF");
        List<Long> seen = new ArrayList<>();
        String cursor = "";
        do {
            var page = staff.get("/api/orders?limit=50&cursor=" + cursor).expect(200).body();
            page.get("items").forEach(o -> seen.add(o.get("id").asLong()));
            cursor = page.get("nextCursor").isNull() ? null : page.get("nextCursor").asString();
        } while (cursor != null);
        assertThat(seen).doesNotHaveDuplicates().hasSize(orderCount());
    }

    @Test
    @DisplayName("로그인하지 않으면 볼 수 없다")
    void loginRequired() throws Exception {
        browsers.guest().get("/api/orders").expect(401);
        browsers.guest().get("/api/orders/stream").expect(401);
    }

    @Test
    @DisplayName("대시보드는 관리자만 보고, 주문 없는 날도 0으로 채우며 합계가 맞는다")
    void dashboard() throws Exception {
        browsers.loginAs("STAFF").get("/api/dashboard/summary").expect(403);
        var body = browsers.loginAs("ADMIN").get("/api/dashboard/summary?days=60").expect(200).body();
        assertThat(body.get("daily")).hasSize(60);
        assertThat(body.get("daily").valueStream().mapToLong(d -> d.get("sales").asLong()).sum())
                .isEqualTo(body.get("totalSales").asLong()).isPositive();
        assertThat(body.get("topProducts")).hasSize(5);
    }
}
