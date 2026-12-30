package lab.cafe.common;

import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import java.util.LinkedHashMap;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.async.AsyncRequestNotUsableException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

/** 컨트롤러에서 나온 모든 오류가 여기로 모여 같은 모양(ApiErrorBody)으로 나갑니다. */
@RestControllerAdvice
public class ApiExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

    /** @ApiResponse가 있어 모든 주소의 명세에 "4XX면 이 모양"이라고 적힙니다. */
    @ApiResponse(responseCode = "4XX", description = "실패", content = @Content(
            mediaType = MediaType.APPLICATION_JSON_VALUE, schema = @Schema(implementation = ApiErrorBody.class)))
    @ExceptionHandler
    ResponseEntity<ApiErrorBody> app(AppException e) {
        return ResponseEntity.status(e.status()).body(e.body());
    }

    /** @Valid 검사에서 걸렸을 때입니다. 한 칸에 오류가 여러 개면 첫 번째만 보여 줍니다. */
    @ExceptionHandler
    ResponseEntity<ApiErrorBody> invalid(MethodArgumentNotValidException e) {
        Map<String, String> fields = new LinkedHashMap<>();
        e.getBindingResult().getAllErrors().forEach(error -> {
            String name = error instanceof FieldError field ? field.getField() : "_";
            fields.putIfAbsent(name, error.getDefaultMessage());
        });
        return ResponseEntity.badRequest()
                .body(ApiErrorBody.of(ApiErrorCode.VALIDATION, "입력한 내용을 확인해 주세요.", fields));
    }

    @ExceptionHandler
    ResponseEntity<ApiErrorBody> badId(MethodArgumentTypeMismatchException e) {
        return app(AppException.invalid("번호가 올바르지 않습니다."));
    }

    @ExceptionHandler
    ResponseEntity<ApiErrorBody> unreadable(HttpMessageNotReadableException e) {
        return app(AppException.invalid("요청 내용을 읽지 못했습니다."));
    }

    @ExceptionHandler
    ResponseEntity<ApiErrorBody> upload(MultipartException e) {
        return app(AppException.invalid(e instanceof MaxUploadSizeExceededException
                ? "이미지는 2MB까지 올릴 수 있습니다."
                : "파일을 읽지 못했습니다."));
    }

    @ExceptionHandler
    ResponseEntity<ApiErrorBody> noAddress(NoResourceFoundException e) {
        return app(AppException.notFound("요청한 주소의"));
    }

    /** 똑같은 요청 둘이 정말 동시에 오면 DB의 UNIQUE가 하나를 막습니다. 화면이 다시 보내면 먼저 저장된 것을 받습니다. */
    @ExceptionHandler
    ResponseEntity<ApiErrorBody> duplicated(DuplicateKeyException e) {
        return app(AppException.conflict("같은 요청을 처리하고 있습니다. 잠시 뒤 다시 시도해 주세요."));
    }

    /** SSE를 보던 화면이 닫힌 것입니다. 답을 보낼 곳이 없으므로 아무것도 하지 않습니다. */
    @ExceptionHandler
    void disconnected(AsyncRequestNotUsableException e) {
    }

    @ExceptionHandler
    ResponseEntity<ApiErrorBody> other(Exception e) {
        // 허용하지 않는 메서드(405)처럼 Spring이 상태 코드를 정해 둔 오류입니다.
        if (e instanceof ErrorResponse known && known.getStatusCode().is4xxClientError()) {
            return ResponseEntity.status(known.getStatusCode())
                    .body(ApiErrorBody.of(ApiErrorCode.VALIDATION, "요청 내용을 읽지 못했습니다.", Map.of()));
        }
        // 원인은 서버 로그에만 남깁니다. SQL이나 파일 경로를 화면에 보여 주면 공격의 단서가 됩니다.
        log.error("처리하지 못한 오류", e);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(ApiErrorBody.of(
                ApiErrorCode.INTERNAL, "서버에서 문제가 생겼습니다. 잠시 뒤 다시 시도해 주세요.", Map.of()));
    }
}
