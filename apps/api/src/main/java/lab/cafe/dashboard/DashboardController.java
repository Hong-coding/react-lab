package lab.cafe.dashboard;

import lab.cafe.common.QueryValues;
import org.jspecify.annotations.Nullable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
class DashboardController {

    private final DashboardService dashboard;

    DashboardController(DashboardService dashboard) {
        this.dashboard = dashboard;
    }

    @GetMapping("/api/dashboard/summary")
    DashboardSummary summary(@RequestParam(required = false) @Nullable String days) {
        return dashboard.summary(QueryValues.between(days, 1, 90, 7));
    }
}
