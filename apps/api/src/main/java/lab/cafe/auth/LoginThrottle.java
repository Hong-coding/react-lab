package lab.cafe.auth;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import lab.cafe.common.ApiErrorCode;
import lab.cafe.common.AppException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

/**
 * 1분에 다섯 번 틀리면 잠시 막습니다.
 * 메모리에 두므로 서버를 여러 대로 늘리면 Redis처럼 함께 보는 저장소로 옮겨야 합니다.
 */
@Component
class LoginThrottle {

    private static final Duration WINDOW = Duration.ofMinutes(1);
    private static final int MAX_FAILURES = 5;

    private record Failures(int count, Instant resetAt) {
    }

    private final Map<String, Failures> failures = new ConcurrentHashMap<>();
    private final Clock clock;

    LoginThrottle(Clock clock) {
        this.clock = clock;
    }

    void check(String key) {
        Failures found = failures.get(key);
        if (found != null && found.resetAt().isAfter(clock.instant()) && found.count() >= MAX_FAILURES) {
            throw new AppException(HttpStatus.TOO_MANY_REQUESTS, ApiErrorCode.TOO_MANY_REQUESTS,
                    "로그인을 여러 번 실패했습니다. 1분 뒤에 다시 시도해 주세요.");
        }
    }

    void fail(String key) {
        Instant now = clock.instant();
        // 지난 기록을 치우지 않으면 아무 이메일이나 넣는 요청만으로 메모리가 계속 늘어납니다.
        failures.values().removeIf(f -> !f.resetAt().isAfter(now));
        failures.merge(key, new Failures(1, now.plus(WINDOW)),
                (old, first) -> new Failures(old.count() + 1, old.resetAt()));
    }

    void success(String key) {
        failures.remove(key);
    }
}
