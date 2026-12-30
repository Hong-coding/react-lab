package lab.cafe.auth;

import jakarta.servlet.http.HttpServletResponse;
import java.time.Duration;
import lab.cafe.config.LabProperties;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

@Component
public class TokenCookies {

    public static final String ACCESS = "lab_access";
    static final String REFRESH = "lab_refresh";

    private final LabProperties properties;

    TokenCookies(LabProperties properties) {
        this.properties = properties;
    }

    void set(HttpServletResponse response, Tokens tokens) {
        // 접근 토큰의 만료는 서버가 판단합니다. 쿠키까지 지워지면 "만료"와 "로그인 안 함"을 구분할 수 없습니다.
        write(response, tokens.access(), tokens.refresh(), properties.refreshTtl());
    }

    void clear(HttpServletResponse response) {
        write(response, "", "", Duration.ZERO);
    }

    private void write(HttpServletResponse response, String access, String refresh, Duration maxAge) {
        add(response, ACCESS, access, "/api", maxAge);
        // 갱신 토큰은 쓰이는 주소에만 보냅니다. 오가는 횟수가 적을수록 새어 나갈 기회도 줄어듭니다.
        add(response, REFRESH, refresh, "/api/auth", maxAge);
    }

    private void add(HttpServletResponse response, String name, String value, String path, Duration maxAge) {
        ResponseCookie cookie = ResponseCookie.from(name, value)
                .httpOnly(true) // 자바스크립트가 읽을 수 없습니다.
                .sameSite("Lax") // 다른 사이트가 보내는 POST에는 붙지 않습니다.
                .secure(properties.secureCookie())
                .path(path)
                .maxAge(maxAge)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}
