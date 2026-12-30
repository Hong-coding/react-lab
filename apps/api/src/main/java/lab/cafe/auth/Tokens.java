package lab.cafe.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HexFormat;

/** 브라우저에 쿠키로 보내는 원문입니다. 뜻이 없는 무작위 문자열이라 풀어 봐도 나오는 정보가 없습니다. */
record Tokens(String access, String refresh) {

    private static final SecureRandom RANDOM = new SecureRandom();

    static Tokens create() {
        return new Tokens(next(), next());
    }

    private static String next() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    /** 토큰은 이미 충분히 긴 난수라 비밀번호처럼 느린 해시를 쓸 필요가 없습니다. */
    static String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    @Override
    public String toString() {
        return "Tokens[***]";
    }
}
