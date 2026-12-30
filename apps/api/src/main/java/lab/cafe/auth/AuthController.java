package lab.cafe.auth;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lab.cafe.common.AppException;
import org.jspecify.annotations.Nullable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
class AuthController {

    private final AuthService auth;
    private final TokenCookies cookies;

    AuthController(AuthService auth, TokenCookies cookies) {
        this.auth = auth;
        this.cookies = cookies;
    }

    @PostMapping("/login")
    User login(@Valid @RequestBody LoginInput input, HttpServletRequest request, HttpServletResponse response) {
        AuthService.LoginResult result = auth.login(input, request.getRemoteAddr());
        cookies.set(response, result.tokens());
        // 토큰은 본문에 넣지 않습니다. 화면의 자바스크립트가 만질 일이 없어야 하기 때문입니다.
        return result.user();
    }

    @PostMapping("/refresh")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void refresh(@CookieValue(name = TokenCookies.REFRESH, required = false) @Nullable String token,
            HttpServletResponse response) {
        try {
            cookies.set(response, auth.refresh(token));
        } catch (AppException e) {
            // 더는 쓸 수 없는 쿠키를 지웁니다. 남겨 두면 다음 방문 때도 만료 → 갱신 실패를 되풀이합니다.
            cookies.clear(response);
            throw e;
        }
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void logout(@CookieValue(name = TokenCookies.REFRESH, required = false) @Nullable String token,
            HttpServletResponse response) {
        auth.logout(token);
        cookies.clear(response);
    }

    /**
     * 로그인한 적이 없으면 오류가 아니라 204(내용 없음)입니다. 쿠키가 있는데 만료됐을 때만 401을 줘서
     * 화면이 "갱신을 시도할 때"와 "그냥 손님일 때"를 구분할 수 있게 합니다.
     */
    @Operation(summary = "내 정보")
    @ApiResponse(responseCode = "200", content = @Content(schema = @Schema(implementation = User.class)))
    @ApiResponse(responseCode = "204", description = "로그인한 적이 없음", content = @Content)
    @GetMapping("/me")
    ResponseEntity<User> me(@AuthenticationPrincipal @Nullable User user,
            @CookieValue(name = TokenCookies.ACCESS, required = false) @Nullable String token) {
        if (user != null) {
            return ResponseEntity.ok(user);
        }
        if (token != null) {
            throw AppException.unauthenticated("로그인이 필요합니다.");
        }
        return ResponseEntity.noContent().build();
    }
}
