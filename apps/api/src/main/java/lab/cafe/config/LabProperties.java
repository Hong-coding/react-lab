package lab.cafe.config;

import java.nio.file.Path;
import java.time.Duration;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * application.yml의 lab.* 값입니다. 문자열 키를 코드 곳곳에 적는 대신 한 곳에서 타입과 함께 읽습니다.
 *
 * @param webOrigins   다른 주소에서 이 API를 직접 불러도 되는 화면의 주소
 * @param secureCookie HTTPS로만 쿠키를 보낼지. http인 로컬에서 켜면 로그인이 안 됩니다.
 */
@ConfigurationProperties("lab")
public record LabProperties(
        String dataDir,
        String webDist,
        List<String> webOrigins,
        Duration accessTtl,
        Duration refreshTtl,
        boolean secureCookie) {

    public Path uploadDir() {
        return Path.of(dataDir, "uploads").toAbsolutePath().normalize();
    }

    public Path webDir() {
        return Path.of(webDist).toAbsolutePath().normalize();
    }
}
