package lab.cafe;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.servlet.http.Cookie;
import java.net.URI;
import java.util.LinkedHashMap;
import java.util.Map;
import org.flywaydb.core.Flyway;
import org.springframework.boot.test.context.TestComponent;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.AbstractMockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** 테스트에서 쓰는 가짜 브라우저를 만듭니다. 받은 쿠키를 기억했다가 다음 요청에 붙입니다. */
@TestComponent
public class Browsers {

    private final MockMvc mvc;
    private final JsonMapper json;
    private final Flyway flyway;

    Browsers(MockMvc mvc, JsonMapper json, Flyway flyway) {
        this.mvc = mvc;
        this.json = json;
        this.flyway = flyway;
    }

    /** 테스트마다 DB를 처음 상태로 만듭니다. 앞 테스트가 남긴 데이터에 결과가 흔들리지 않습니다. */
    public void resetData() {
        flyway.clean();
        flyway.migrate();
    }

    public Browser guest() {
        return new Browser();
    }

    public Browser loginAs(String role) throws Exception {
        for (JsonNode account : json.readTree(new ClassPathResource("seed-accounts.json").getInputStream())) {
            if (account.get("role").asString().equals(role)) {
                Browser browser = new Browser();
                browser.post("/api/auth/login", Map.of(
                        "email", account.get("email").asString(),
                        "password", account.get("password").asString())).expect(200);
                return browser;
            }
        }
        throw new IllegalArgumentException("시드 계정이 없습니다: " + role);
    }

    public record Reply(MockHttpServletResponse response, JsonNode body) {

        public Reply expect(int status) {
            assertThat(response.getStatus()).as("%s", body).isEqualTo(status);
            return this;
        }
    }

    public class Browser {

        private final Map<String, Cookie> cookies = new LinkedHashMap<>();
        private final Map<String, String> headers = new LinkedHashMap<>();

        public Browser with(String header, String value) {
            headers.put(header, value);
            return this;
        }

        public Map<String, Cookie> cookies() {
            return cookies;
        }

        public Reply get(String url) throws Exception {
            return send(MockMvcRequestBuilders.get(URI.create(url)));
        }

        public Reply delete(String url) throws Exception {
            return send(MockMvcRequestBuilders.delete(url));
        }

        public Reply post(String url, Object body) throws Exception {
            return write(HttpMethod.POST, url, body);
        }

        public Reply put(String url, Object body) throws Exception {
            return write(HttpMethod.PUT, url, body);
        }

        public Reply patch(String url, Object body) throws Exception {
            return write(HttpMethod.PATCH, url, body);
        }

        private Reply write(HttpMethod method, String url, Object body) throws Exception {
            String text = body instanceof String raw ? raw : json.writeValueAsString(body);
            return send(MockMvcRequestBuilders.request(method, url)
                    .contentType(MediaType.APPLICATION_JSON).content(text));
        }

        public Reply send(AbstractMockHttpServletRequestBuilder<?> request) throws Exception {
            headers.forEach(request::header);
            if (!cookies.isEmpty()) {
                request.cookie(cookies.values().toArray(Cookie[]::new));
            }
            MockHttpServletResponse response = mvc.perform(request).andReturn().getResponse();
            for (Cookie cookie : response.getCookies()) {
                if (cookie.getMaxAge() == 0) {
                    cookies.remove(cookie.getName());
                } else {
                    cookies.put(cookie.getName(), new Cookie(cookie.getName(), cookie.getValue()));
                }
            }
            byte[] content = response.getContentAsByteArray();
            boolean isJson = String.valueOf(response.getContentType()).contains("json") && content.length > 0;
            return new Reply(response, isJson ? json.readTree(content) : json.nullNode());
        }
    }
}
