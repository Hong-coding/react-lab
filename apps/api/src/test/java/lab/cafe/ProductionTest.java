package lab.cafe;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

@ApiTest
@ActiveProfiles(profiles = "test", inheritProfiles = false)
@TestPropertySource(properties = "lab.web-dist=target/fake-web")
@DisplayName("운영 모드")
class ProductionTest {

    @Autowired
    Browsers browsers;

    @BeforeAll
    static void fakeWeb() throws Exception {
        Path dist = Files.createDirectories(Path.of("target/fake-web/assets")).getParent();
        Files.writeString(dist.resolve("index.html"), "<title>화면</title>");
        Files.writeString(dist.resolve("assets/app-abc123.js"), "1");
    }

    @Test
    @DisplayName("지연·오류 헤더, 학습용 주소, API 명세가 없다")
    void noLabTools() throws Exception {
        browsers.guest().with("X-Lab-Fail-Rate", "1").get("/api/health").expect(200);
        browsers.loginAs("STAFF").post("/api/dev/expire-access", "").expect(404);
        assertThat(browsers.guest().get("/v3/api-docs").response().getContentAsString(StandardCharsets.UTF_8)).contains("화면");
    }

    @Test
    @DisplayName("모르는 주소에는 index.html을 주되, API 주소와 없는 파일에는 주지 않는다")
    void singlePage() throws Exception {
        var guest = browsers.guest();
        // MockMvc는 forward를 따라가지 않으므로 어디로 넘기는지만 봅니다.
        assertThat(guest.get("/").expect(200).response().getForwardedUrl()).isEqualTo("/index.html");
        for (String url : new String[] {"/index.html", "/orders/3"}) {
            var page = guest.get(url).expect(200).response();
            assertThat(page.getContentAsString(StandardCharsets.UTF_8)).contains("화면");
            assertThat(page.getHeader("Cache-Control")).isEqualTo("no-cache");
        }
        assertThat(guest.get("/assets/app-abc123.js").expect(200).response().getHeader("Cache-Control"))
                .contains("immutable");
        guest.get("/assets/old.js").expect(404);
        browsers.loginAs("STAFF").get("/api/nothing").expect(404);
    }
}
