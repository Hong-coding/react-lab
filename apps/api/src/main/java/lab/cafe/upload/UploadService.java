package lab.cafe.upload;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.HexFormat;
import java.util.UUID;
import lab.cafe.common.AppException;
import lab.cafe.config.LabProperties;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Service;

@Service
class UploadService {

    private final Path dir;

    UploadService(LabProperties properties) {
        this.dir = properties.uploadDir();
    }

    /** 파일 이름은 새로 짓습니다. 올린 이름을 그대로 쓰면 `../../` 같은 경로로 다른 파일을 덮을 수 있습니다. */
    String saveImage(byte[] data) throws IOException {
        String extension = extensionOf(data);
        if (extension == null) {
            throw AppException.invalid("PNG, JPEG, WebP 이미지만 올릴 수 있습니다.");
        }
        String name = UUID.randomUUID() + "." + extension;
        Files.createDirectories(dir);
        Files.write(dir.resolve(name), data);
        return "/api/uploads/" + name;
    }

    /** 이미지 파일은 종류마다 앞부분 바이트가 정해져 있습니다. 확장자를 바꿔 속인 파일을 여기서 걸러 냅니다. */
    private static @Nullable String extensionOf(byte[] data) {
        String hex = HexFormat.of().formatHex(Arrays.copyOf(data, 8));
        if (hex.equals("89504e470d0a1a0a")) {
            return "png";
        }
        if (hex.startsWith("ffd8ff")) {
            return "jpg";
        }
        String text = new String(Arrays.copyOf(data, 12), StandardCharsets.ISO_8859_1);
        return text.startsWith("RIFF") && text.endsWith("WEBP") ? "webp" : null;
    }
}
