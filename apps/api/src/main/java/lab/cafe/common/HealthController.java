package lab.cafe.common;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class HealthController {

    record Health(boolean ok) {
    }

    @GetMapping("/api/health")
    Health health() {
        return new Health(true);
    }
}
