package lab.cafe.dashboard;

import java.time.LocalDate;
import java.util.List;

/** @param daily 주문이 없는 날도 0으로 채워 보냅니다. 빠진 날이 있으면 그래프가 거짓말을 합니다. */
public record DashboardSummary(
        int days,
        long totalSales,
        long orderCount,
        long averageOrder,
        long cancelledCount,
        List<DailySales> daily,
        List<TopProduct> topProducts) {

    public record DailySales(LocalDate date, long sales, long orders) {
    }

    public record TopProduct(long productId, String name, long quantity, long sales) {
    }

    record Totals(long totalSales, long orderCount, long cancelledCount) {
    }
}
