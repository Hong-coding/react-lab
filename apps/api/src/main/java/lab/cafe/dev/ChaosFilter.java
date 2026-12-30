package lab.cafe.dev;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.concurrent.ThreadLocalRandom;
import lab.cafe.common.ApiErrorCode;
import lab.cafe.common.AppException;
import lab.cafe.common.ErrorWriter;
import org.jspecify.annotations.Nullable;
import org.springframework.context.annotation.Profile;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * 로딩·재시도·롤백을 눈으로 보려고 일부러 느리게 하거나 실패시킵니다. 개발 프로필에서만 만들어집니다.
 * 처리하기 "전에" 실패시키므로 DB에는 아무것도 남지 않습니다.
 */
@Component
@Profile("dev")
@Order(Ordered.HIGHEST_PRECEDENCE + 20)
class ChaosFilter extends OncePerRequestFilter {

    private static final double MAX_DELAY_MS = 10_000;

    private final ErrorWriter errors;

    ChaosFilter(ErrorWriter errors) {
        this.errors = errors;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        try {
            Thread.sleep((long) Math.min(number(request.getHeader("X-Lab-Delay")), MAX_DELAY_MS));
        } catch (InterruptedException e) {
            // 서버가 꺼지는 중입니다. 기다리던 일을 멈추라는 표시를 되돌려 놓습니다.
            Thread.currentThread().interrupt();
        }
        if (ThreadLocalRandom.current().nextDouble() < number(request.getHeader("X-Lab-Fail-Rate"))) {
            errors.write(response, new AppException(HttpStatus.SERVICE_UNAVAILABLE, ApiErrorCode.LAB_FAILURE,
                    "학습용으로 일부러 낸 오류입니다."));
            return;
        }
        chain.doFilter(request, response);
    }

    private static double number(@Nullable String text) {
        try {
            return text == null ? 0 : Math.max(0, Double.parseDouble(text));
        } catch (NumberFormatException e) {
            return 0;
        }
    }
}
