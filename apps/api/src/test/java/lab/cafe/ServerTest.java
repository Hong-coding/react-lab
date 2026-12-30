package lab.cafe;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.CookieManager;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse;
import java.net.http.HttpResponse.BodyHandlers;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.core.io.ClassPathResource;
import org.springframework.test.context.ActiveProfiles;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** 실시간 연결과 업로드 크기 제한은 진짜 서버(Tomcat)가 있어야 확인할 수 있습니다. */
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@ActiveProfiles({"dev", "test"})
@DisplayName("진짜 서버로만 확인할 수 있는 것")
@Timeout(20)
class ServerTest {

    @LocalServerPort
    int port;

    final HttpClient http = HttpClient.newBuilder()
            .version(HttpClient.Version.HTTP_1_1).cookieHandler(new CookieManager()).build();

    private HttpRequest.Builder to(String path) {
        return HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).timeout(Duration.ofSeconds(15));
    }

    private void login(int index) throws Exception {
        JsonNode account = JsonMapper.shared()
                .readTree(new ClassPathResource("seed-accounts.json").getInputStream()).get(index);
        String body = JsonMapper.shared().writeValueAsString(account);
        var reply = http.send(to("/api/auth/login").header("Content-Type", "application/json")
                .POST(BodyPublishers.ofString(body)).build(), BodyHandlers.discarding());
        assertThat(reply.statusCode()).isEqualTo(200);
    }

    @Test
    @DisplayName("새 주문이 들어오면 SSE로 알려 준다")
    void stream() throws Exception {
        login(1);
        var stream = http.send(to("/api/orders/stream").GET().build(), BodyHandlers.ofInputStream());
        assertThat(stream.headers().firstValue("Content-Type")).hasValueSatisfying(
                type -> assertThat(type).startsWith("text/event-stream"));
        try (var reader = new BufferedReader(new InputStreamReader(stream.body(), StandardCharsets.UTF_8))) {
            assertThat(reader.readLine()).startsWith("retry:");
            http.send(to("/api/dev/simulate-order").POST(BodyPublishers.noBody()).build(), BodyHandlers.discarding());
            String event = reader.lines().filter(line -> line.startsWith("data:")).findFirst().orElseThrow();
            assertThat(event).contains("\"type\":\"order-created\"", "다른 단말");
        }
    }

    @Test
    @DisplayName("2MB를 넘는 파일은 이유를 알려 주며 거절한다")
    void tooLarge() throws Exception {
        login(0);
        for (int megabytes : new int[] {2, 6}) {
            String head = "--x\r\nContent-Disposition: form-data; name=\"image\"; filename=\"a.png\"\r\n\r\n";
            byte[] file = new byte[megabytes * 1024 * 1024 + 1];
            HttpResponse<String> reply = http.send(to("/api/uploads/images")
                    .header("Content-Type", "multipart/form-data; boundary=x")
                    .POST(BodyPublishers.concat(BodyPublishers.ofString(head), BodyPublishers.ofByteArray(file),
                            BodyPublishers.ofString("\r\n--x--\r\n"))).build(), BodyHandlers.ofString());
            assertThat(reply.statusCode()).isEqualTo(400);
            assertThat(reply.body()).contains("2MB");
        }
    }
}
