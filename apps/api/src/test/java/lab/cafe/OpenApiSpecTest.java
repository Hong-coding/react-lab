package lab.cafe;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import tools.jackson.databind.SerializationFeature;
import tools.jackson.databind.cfg.JsonNodeFeature;
import tools.jackson.databind.json.JsonMapper;

@ApiTest
@DisplayName("API 명세")
class OpenApiSpecTest {

    private static final Path SPEC = Path.of("../../packages/shared/openapi.json");

    @Autowired
    Browsers browsers;

    /** 서버만 고치고 명세를 안 만들면 여기서 걸립니다. 화면의 타입은 이 파일에서 만들어집니다. */
    @Test
    @DisplayName("저장해 둔 명세가 지금 코드와 같다")
    void upToDate() throws Exception {
        JsonMapper json = JsonMapper.builder()
                .enable(SerializationFeature.INDENT_OUTPUT)
                .enable(JsonNodeFeature.WRITE_PROPERTIES_SORTED)
                .build();
        var spec = browsers.guest().get("/v3/api-docs").expect(200).body();
        ((tools.jackson.databind.node.ObjectNode) spec).remove("servers");
        String current = json.writeValueAsString(spec).replace("\r\n", "\n") + "\n";
        if (Boolean.getBoolean("openapi.update")) {
            Files.writeString(SPEC, current);
        }
        assertThat(json.readTree(Files.readString(SPEC)))
                .as("서버의 요청·응답 모양이 바뀌었습니다. 저장소 맨 위에서 `npm run api:types`를 실행하세요.")
                .isEqualTo(json.readTree(current));
    }
}
