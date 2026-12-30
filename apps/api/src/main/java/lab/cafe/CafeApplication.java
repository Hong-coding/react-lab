package lab.cafe;

import java.time.Clock;
import java.time.Duration;
import java.time.temporal.ChronoUnit;
import lab.cafe.config.LabProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.EnableScheduling;

// 로그인은 우리 AuthService가 하므로, Spring이 만들어 주는 임시 사용자는 필요 없습니다.
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
@EnableScheduling
@EnableConfigurationProperties(LabProperties.class)
public class CafeApplication {

    private static final Logger log = LoggerFactory.getLogger(CafeApplication.class);

    public static void main(String[] args) {
        SpringApplication.run(CafeApplication.class, args);
    }

    /** "지금"을 부품으로 받으면 테스트에서 시각을 정할 수 있습니다. DB와 맞춰 밀리초까지만 씁니다. */
    @Bean
    Clock clock() {
        return Clock.tick(Clock.systemDefaultZone(), Duration.of(1, ChronoUnit.MILLIS));
    }

    @EventListener
    void ready(ApplicationReadyEvent event) {
        log.info("API 서버: http://localhost:{}",
                event.getApplicationContext().getEnvironment().getProperty("local.server.port"));
    }
}
