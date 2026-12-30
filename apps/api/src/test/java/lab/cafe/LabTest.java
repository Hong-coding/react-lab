package lab.cafe;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

@ApiTest
@DisplayName("학습용 기능")
class LabTest {

    @Autowired
    Browsers browsers;

    @Test
    @DisplayName("메모를 만들고 고치고 지운다")
    void memos() throws Exception {
        var guest = browsers.guest();
        var memo = guest.post("/api/lab/memos", Map.of("text", " 연습 ")).expect(201).body();
        String url = "/api/lab/memos/" + memo.get("id").asLong();
        var patched = guest.patch(url, Map.of("done", true)).expect(200).body();
        assertThat(patched.get("text").asString()).isEqualTo("연습");
        assertThat(patched.get("done").asBoolean()).isTrue();
        guest.patch(url, Map.of()).expect(400);
        guest.patch(url, Map.of("text", " ")).expect(400);
        guest.delete(url).expect(204);
        guest.delete(url).expect(404);
    }

    @Test
    @DisplayName("지연·오류 헤더는 개발 프로필에서 듣는다")
    void chaos() throws Exception {
        var body = browsers.guest().with("X-Lab-Fail-Rate", "1").get("/api/health").expect(503).body();
        assertThat(body.get("error").get("code").asString()).isEqualTo("LAB_FAILURE");
    }

    @Test
    @DisplayName("다른 단말의 주문을 흉내 낸다")
    void simulate() throws Exception {
        browsers.loginAs("STAFF").post("/api/dev/simulate-order", "").expect(201);
    }

    @Test
    @DisplayName("잘못된 요청은 500이 아니라 400번대로 답한다")
    void badRequests() throws Exception {
        var guest = browsers.guest();
        guest.post("/api/lab/memos", "{oops").expect(400);
        guest.get("/api/products/abc").expect(400);
        guest.put("/api/lab/memos", Map.of()).expect(405);
        guest.post("/api/lab/memos", Map.of("text", "가".repeat(100_000))).expect(413);
    }
}
