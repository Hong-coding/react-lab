package lab.cafe.seed;

import java.io.InputStream;
import java.sql.Connection;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZonedDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.UUID;
import java.util.stream.IntStream;
import lab.cafe.auth.Role;
import lab.cafe.order.OrderStatus;
import org.flywaydb.core.api.migration.BaseJavaMigration;
import org.flywaydb.core.api.migration.Context;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.SingleConnectionDataSource;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import tools.jackson.databind.json.JsonMapper;

/**
 * 계정과 최근 30일 주문을 만듭니다. "오늘"에 맞춘 날짜와 비밀번호 해시가 필요해 SQL이 아니라 Java로 씁니다.
 * 클래스 이름의 V3가 마이그레이션 번호입니다.
 */
class V3__sample_orders extends BaseJavaMigration {

    private static final List<String> NAMES =
            List.of("하늘", "바다", "구름", "나무", "노을", "이슬", "가람", "다온", "라온", "마루");
    private static final List<OrderStatus> FLOW =
            List.of(OrderStatus.RECEIVED, OrderStatus.MAKING, OrderStatus.READY, OrderStatus.COMPLETED);
    private static final int DAYS = 30;
    private static final long STAFF_ID = 2;

    record Account(String email, String name, String role, String password) {
    }

    record Line(long id, String name, int price, int quantity) {
    }

    private final PasswordEncoder passwords;
    private final JsonMapper json;
    private final Clock clock;

    V3__sample_orders(PasswordEncoder passwords, JsonMapper json, Clock clock) {
        this.passwords = passwords;
        this.json = json;
        this.clock = clock;
    }

    @Override
    public void migrate(Context context) throws Exception {
        Connection connection = context.getConnection();
        // Flyway의 연결을 그대로 써야 중간에 실패했을 때 함께 되돌려집니다. 닫는 일도 Flyway가 합니다.
        JdbcClient db = JdbcClient.create(new SingleConnectionDataSource(connection, true));
        try (InputStream file = new ClassPathResource("seed-accounts.json").getInputStream()) {
            for (Account account : json.readValue(file, Account[].class)) {
                db.sql("INSERT INTO users (email, name, role, password_hash) VALUES (?, ?, ?, ?)")
                        .params(account.email(), account.name(), Role.valueOf(account.role()).name(),
                                passwords.encode(account.password()))
                        .update();
            }
        }
        insertOrders(db);
    }

    private void insertOrders(JdbcClient db) {
        List<Line> products = db.sql("SELECT id, name, price, 1 AS quantity FROM products ORDER BY id")
                .query(Line.class).list();
        // 씨앗을 정한 난수입니다. 누가 실행해도 같은 화면이 나와야 문서와 맞습니다.
        Random random = new Random(20260101);
        for (int daysAgo = DAYS - 1; daysAgo >= 0; daysAgo--) {
            int count = 3 + random.nextInt(6);
            int day = daysAgo;
            List<Instant> times = IntStream.range(0, count).mapToObj(i -> orderTime(day, random)).sorted().toList();
            for (int i = 0; i < count; i++) {
                // 진행 중인 주문은 오늘 것 중 가장 최근 세 건만 둡니다.
                int fromLast = day == 0 ? count - 1 - i : FLOW.size();
                OrderStatus status = fromLast < 3 ? FLOW.get(fromLast)
                        : random.nextInt(100) < 6 ? OrderStatus.CANCELLED : OrderStatus.COMPLETED;
                insertOrder(db, times.get(i), status, pickLines(products, random),
                        NAMES.get(random.nextInt(NAMES.size())));
            }
        }
    }

    private void insertOrder(JdbcClient db, Instant at, OrderStatus status, Collection<Line> lines, String customer) {
        long orderNo = db.sql("SELECT nextval('order_no_seq')").query(Long.class).single();
        GeneratedKeyHolder key = new GeneratedKeyHolder();
        db.sql("""
                INSERT INTO orders (order_no, client_request_id, status, customer_name, total, created_by, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)""")
                .params("H%05d".formatted(orderNo), UUID.randomUUID(), status.name(), customer,
                        lines.stream().mapToInt(l -> l.price() * l.quantity()).sum(), STAFF_ID, Timestamp.from(at))
                .update(key, "id");
        long orderId = key.getKey().longValue();
        for (Line line : lines) {
            db.sql("""
                    INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity)
                    VALUES (?, ?, ?, ?, ?)""")
                    .params(orderId, line.id(), line.name(), line.price(), line.quantity())
                    .update();
        }
        List<OrderStatus> path = status == OrderStatus.CANCELLED
                ? List.of(OrderStatus.RECEIVED, OrderStatus.CANCELLED)
                : FLOW.subList(0, FLOW.indexOf(status) + 1);
        for (int step = 0; step < path.size(); step++) {
            db.sql("""
                    INSERT INTO order_status_logs (order_id, from_status, to_status, changed_by, changed_at)
                    VALUES (?, ?, ?, ?, ?)""")
                    .param(orderId)
                    .param(step == 0 ? null : path.get(step - 1).name())
                    .param(path.get(step).name())
                    .param(STAFF_ID)
                    .param(Timestamp.from(at.plus(step * 3L, ChronoUnit.MINUTES)))
                    .update();
        }
    }

    private Instant orderTime(int daysAgo, Random random) {
        ZonedDateTime now = ZonedDateTime.now(clock);
        if (daysAgo == 0) {
            // 새벽에 처음 실행해도 미래 시각의 주문이 생기지 않게 지금보다 앞으로만 만듭니다.
            return now.minusMinutes(15 + random.nextInt(170)).toInstant();
        }
        return now.minusDays(daysAgo).with(LocalTime.of(8 + random.nextInt(12), random.nextInt(60))).toInstant();
    }

    private static Collection<Line> pickLines(List<Line> products, Random random) {
        Map<Long, Line> picked = new LinkedHashMap<>();
        int count = 1 + random.nextInt(3);
        for (int i = 0; i < count; i++) {
            // 제곱하면 앞쪽 상품이 더 자주 뽑혀 "많이 팔린 상품" 순위가 실제처럼 갈립니다.
            Line p = products.get((int) (Math.pow(random.nextDouble(), 2) * products.size()));
            picked.put(p.id(), new Line(p.id(), p.name(), p.price(), 1 + random.nextInt(2)));
        }
        return picked.values();
    }
}
