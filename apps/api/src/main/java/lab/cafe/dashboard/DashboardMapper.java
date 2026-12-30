package lab.cafe.dashboard;

import java.time.Instant;
import java.util.List;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
interface DashboardMapper {

    DashboardSummary.Totals totals(Instant since);

    List<DashboardSummary.DailySales> daily(@Param("since") Instant since, @Param("zone") String zone);

    List<DashboardSummary.TopProduct> topProducts(@Param("since") Instant since, @Param("limit") int limit);
}
