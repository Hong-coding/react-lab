package lab.cafe.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.net.URI;
import java.util.Set;
import lab.cafe.common.ApiErrorCode;
import lab.cafe.common.AppException;
import lab.cafe.common.ErrorWriter;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * 쿠키는 브라우저가 알아서 붙이므로, 다른 사이트가 우리 API로 몰래 요청을 보낼 수 있습니다(CSRF).
 * 값을 바꾸는 요청은 Origin이 우리 화면인지 확인합니다. Origin은 브라우저가 붙이며 페이지가 속일 수 없습니다.
 * Origin이 없는 요청(curl, 테스트)은 남의 쿠키를 실어 보낼 수 없으므로 이 공격과 상관이 없습니다.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 30)
class RequestGuardFilter extends OncePerRequestFilter {

    private static final Set<String> SAFE_METHODS = Set.of("GET", "HEAD", "OPTIONS");
    private static final int MAX_JSON_BYTES = 100 * 1024;

    private final LabProperties properties;
    private final ErrorWriter errors;

    RequestGuardFilter(LabProperties properties, ErrorWriter errors) {
        this.properties = properties;
        this.errors = errors;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        if (!SAFE_METHODS.contains(request.getMethod()) && !fromOurPage(request)) {
            errors.write(response, new AppException(HttpStatus.FORBIDDEN, ApiErrorCode.FORBIDDEN,
                    "허용되지 않은 주소에서 보낸 요청입니다."));
            return;
        }
        String type = request.getContentType();
        if (type != null && type.contains("json") && request.getContentLengthLong() > MAX_JSON_BYTES) {
            errors.write(response, new AppException(HttpStatus.CONTENT_TOO_LARGE, ApiErrorCode.VALIDATION,
                    "요청 내용이 너무 큽니다."));
            return;
        }
        chain.doFilter(request, response);
    }

    private boolean fromOurPage(HttpServletRequest request) {
        String origin = request.getHeader(HttpHeaders.ORIGIN);
        if (origin == null || properties.webOrigins().contains(origin)) {
            return true;
        }
        try {
            String authority = URI.create(origin).getAuthority();
            return authority != null && authority.equals(request.getHeader(HttpHeaders.HOST));
        } catch (IllegalArgumentException e) {
            return false;
        }
    }
}
