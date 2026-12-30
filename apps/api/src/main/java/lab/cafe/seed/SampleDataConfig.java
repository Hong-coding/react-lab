package lab.cafe.seed;

import java.time.Clock;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.flyway.autoconfigure.FlywayConfigurationCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import tools.jackson.databind.json.JsonMapper;

/** 연습용 데이터입니다. SAMPLE_DATA=false면 테이블만 만들고 이 폴더의 내용은 넣지 않습니다. */
@Configuration
@ConditionalOnProperty("lab.sample-data")
class SampleDataConfig {

    @Bean
    FlywayConfigurationCustomizer sampleLocation() {
        return flyway -> flyway.locations("classpath:db/migration", "classpath:db/sample");
    }

    @Bean
    V3__sample_orders sampleOrders(PasswordEncoder passwords, JsonMapper json, Clock clock) {
        return new V3__sample_orders(passwords, json, clock);
    }
}
