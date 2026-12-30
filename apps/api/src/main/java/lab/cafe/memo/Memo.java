package lab.cafe.memo;

import java.time.Instant;

/** 학습 화면이 로그인 없이 저장·수정·삭제를 연습하는 작은 자원입니다. */
public record Memo(long id, String text, boolean done, Instant createdAt) {
}
