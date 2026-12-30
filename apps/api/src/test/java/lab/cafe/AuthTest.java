package lab.cafe;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

@ApiTest
@DisplayName("인증")
class AuthTest {

    @Autowired
    Browsers browsers;

    @BeforeEach
    void reset() {
        browsers.resetData();
    }

    @Test
    @DisplayName("로그인한 적이 없으면 오류가 아니라 204를 준다")
    void guest() throws Exception {
        browsers.guest().get("/api/auth/me").expect(204);
    }

    @Test
    @DisplayName("로그인하면 토큰을 자바스크립트가 못 읽는 쿠키로만 준다")
    void cookiesOnly() throws Exception {
        var browser = browsers.loginAs("ADMIN");
        var reply = browser.post("/api/auth/refresh", "").expect(204);
        assertThat(reply.response().getHeaders("Set-Cookie")).hasSize(2)
                .allSatisfy(c -> assertThat(c).contains("HttpOnly", "SameSite=Lax"));
        var me = browser.get("/api/auth/me").expect(200).body();
        assertThat(me.propertyNames()).containsExactlyInAnyOrder("id", "email", "name", "role");
        assertThat(me.get("role").asString()).isEqualTo("admin");
    }

    @Test
    @DisplayName("비밀번호가 틀려도, 없는 계정이어도 같은 답을 준다")
    void sameMessage() throws Exception {
        var wrong = login("admin@hanbit.test").expect(401);
        var nobody = login("nobody@hanbit.test").expect(401);
        assertThat(wrong.body()).isEqualTo(nobody.body());
    }

    @Test
    @DisplayName("다섯 번 틀리면 잠시 막는다")
    void throttle() throws Exception {
        for (int i = 0; i < 5; i++) {
            login("throttle@hanbit.test").expect(401);
        }
        login("throttle@hanbit.test").expect(429);
    }

    @Test
    @DisplayName("접근 토큰이 만료되면 401이고, 갱신하면 다시 된다")
    void refresh() throws Exception {
        var staff = browsers.loginAs("STAFF");
        staff.post("/api/dev/expire-access", "").expect(204);
        staff.get("/api/auth/me").expect(401);
        staff.post("/api/auth/refresh", "").expect(204);
        staff.get("/api/auth/me").expect(200);
    }

    @Test
    @DisplayName("한 번 쓴 갱신 토큰과 로그아웃한 토큰은 통하지 않는다")
    void oldTokens() throws Exception {
        var staff = browsers.loginAs("STAFF");
        var thief = browsers.guest();
        thief.cookies().putAll(staff.cookies());
        staff.post("/api/auth/refresh", "").expect(204);
        thief.post("/api/auth/refresh", "").expect(401);

        thief.cookies().putAll(staff.cookies());
        staff.post("/api/auth/logout", "").expect(204);
        thief.post("/api/auth/refresh", "").expect(401);
    }

    @Test
    @DisplayName("다른 사이트에서 보낸 변경 요청은 거절한다")
    void otherSite() throws Exception {
        var staff = browsers.loginAs("STAFF");
        staff.with("Origin", "http://evil.test").post("/api/auth/logout", "").expect(403);
        staff.with("Host", "cafe.test").with("Origin", "http://cafe.test").post("/api/auth/refresh", "").expect(204);
        staff.with("Origin", "http://allowed.test").post("/api/auth/logout", "").expect(204);
    }

    @Test
    @DisplayName("CORS 헤더는 허용한 주소에만 붙는다")
    void cors() throws Exception {
        String header = "Access-Control-Allow-Origin";
        var evil = browsers.guest().with("Origin", "http://evil.test").get("/api/health");
        assertThat(evil.response().getHeader(header)).isNull();
        var ok = browsers.guest().with("Origin", "http://allowed.test").get("/api/health");
        assertThat(ok.response().getHeader(header)).isEqualTo("http://allowed.test");
    }

    @Test
    @DisplayName("규칙을 적지 않은 API 주소는 로그인해야 들어갈 수 있다")
    void closedByDefault() throws Exception {
        browsers.guest().get("/api/not-listed").expect(401);
        browsers.loginAs("STAFF").get("/api/not-listed").expect(404);
    }

    private Browsers.Reply login(String email) throws Exception {
        return browsers.guest().post("/api/auth/login", Map.of("email", email, "password", "wrong"));
    }
}
