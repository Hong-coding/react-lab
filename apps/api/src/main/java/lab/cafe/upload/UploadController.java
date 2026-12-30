package lab.cafe.upload;

import java.io.IOException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
class UploadController {

    record UploadedImage(String url) {
    }

    private final UploadService uploads;

    UploadController(UploadService uploads) {
        this.uploads = uploads;
    }

    /** 크기 제한(2MB)은 application.yml의 spring.servlet.multipart에 있습니다. */
    @PostMapping(path = "/api/uploads/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    UploadedImage upload(@RequestPart("image") MultipartFile image) throws IOException {
        return new UploadedImage(uploads.saveImage(image.getBytes()));
    }
}
