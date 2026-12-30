package lab.cafe.auth;

import java.time.Clock;
import java.time.Instant;
import java.util.Locale;
import lab.cafe.common.AppException;
import lab.cafe.config.LabProperties;
import org.jspecify.annotations.Nullable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 토큰은 뜻이 없는 무작위 문자열입니다. JWT와 달리 서명 비밀키가 필요 없어 관리할 시크릿이 하나 줄고,
 * 로그아웃하면 DB에서 지워져 바로 무효가 됩니다. 대신 요청마다 DB를 한 번 읽습니다.
 */
@Service
public class AuthService {

    record LoginResult(User user, Tokens tokens) {
    }

    private final UserMapper users;
    private final PasswordEncoder passwords;
    private final LoginThrottle throttle;
    private final LabProperties properties;
    private final Clock clock;
    private final String dummyHash;

    AuthService(UserMapper users, PasswordEncoder passwords, LoginThrottle throttle,
            LabProperties properties, Clock clock) {
        this.users = users;
        this.passwords = passwords;
        this.throttle = throttle;
        this.properties = properties;
        this.clock = clock;
        this.dummyHash = passwords.encode(Tokens.create().access());
    }

    @Transactional
    LoginResult login(LoginInput input, String ip) {
        String email = input.email().toLowerCase(Locale.ROOT);
        String key = ip + "|" + email;
        throttle.check(key);
        LoginUser found = users.findForLogin(email);
        // 없는 계정이어도 똑같이 계산합니다. 응답이 빠르면 "가입 안 된 이메일"임이 드러납니다.
        boolean matches = passwords.matches(input.password(), found == null ? dummyHash : found.passwordHash());
        if (found == null || !matches) {
            throttle.fail(key);
            throw AppException.unauthenticated("이메일 또는 비밀번호가 맞지 않습니다.");
        }
        throttle.success(key);
        users.deleteExpiredSessions(clock.instant());
        Tokens tokens = Tokens.create();
        users.insertSession(found.id(), sessionOf(tokens));
        return new LoginResult(found.toUser(), tokens);
    }

    /** 갱신할 때마다 갱신 토큰도 새로 줍니다. 훔친 옛 토큰은 더 이상 통하지 않습니다. */
    @Transactional
    Tokens refresh(@Nullable String refreshToken) {
        if (refreshToken != null) {
            String oldHash = Tokens.hash(refreshToken);
            Long sessionId = users.findSessionId(oldHash, clock.instant());
            Tokens tokens = Tokens.create();
            if (sessionId != null && users.rotateSession(sessionId, oldHash, sessionOf(tokens)) == 1) {
                return tokens;
            }
        }
        throw AppException.unauthenticated("로그인이 만료됐습니다. 다시 로그인해 주세요.");
    }

    void logout(@Nullable String refreshToken) {
        if (refreshToken != null) {
            users.deleteSession(Tokens.hash(refreshToken));
        }
    }

    public @Nullable User findByAccessToken(String accessToken) {
        return users.findByAccessHash(Tokens.hash(accessToken), clock.instant());
    }

    /** 학습용입니다. 15분을 기다리지 않고 만료된 상황을 만듭니다. */
    public void expireAccess(String accessToken) {
        users.expireAccess(Tokens.hash(accessToken), clock.instant().minusSeconds(1));
    }

    private Session sessionOf(Tokens tokens) {
        Instant now = clock.instant();
        return new Session(
                Tokens.hash(tokens.access()), now.plus(properties.accessTtl()),
                Tokens.hash(tokens.refresh()), now.plus(properties.refreshTtl()));
    }
}
