package lab.cafe.dashboard;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lab.cafe.dashboard.DashboardSummary.DailySales;
import org.springframework.stereotype.Service;

@Service
class DashboardService {

    private static final int TOP_COUNT = 5;

    private final DashboardMapper mapper;
    private final Clock clock;

    DashboardService(DashboardMapper mapper, Clock clock) {
        this.mapper = mapper;
        this.clock = clock;
    }

    /** 저장은 시간대가 붙은 시각으로, 집계는 이 서버의 시간대로 합니다. */
    DashboardSummary summary(int days) {
        LocalDate from = LocalDate.now(clock).minusDays(days - 1L);
        Instant since = from.atStartOfDay(clock.getZone()).toInstant();
        DashboardSummary.Totals totals = mapper.totals(since);
        Map<LocalDate, DailySales> byDate = mapper.daily(since, clock.getZone().getId()).stream()
                .collect(Collectors.toMap(DailySales::date, Function.identity()));
        List<DailySales> daily = from.datesUntil(from.plusDays(days))
                .map(date -> byDate.getOrDefault(date, new DailySales(date, 0, 0)))
                .toList();
        long average = totals.orderCount() == 0 ? 0 : Math.round((double) totals.totalSales() / totals.orderCount());
        return new DashboardSummary(days, totals.totalSales(), totals.orderCount(), average,
                totals.cancelledCount(), daily, mapper.topProducts(since, TOP_COUNT));
    }
}
