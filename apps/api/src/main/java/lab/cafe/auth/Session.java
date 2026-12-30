package lab.cafe.auth;

import java.time.Instant;

/** DB에 저장하는 모양입니다. 토큰 원문은 어디에도 없고 해시만 있습니다. */
record Session(String accessHash, Instant accessExpiresAt, String refreshHash, Instant refreshExpiresAt) {
}
