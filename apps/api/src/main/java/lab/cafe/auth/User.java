package lab.cafe.auth;

/** 화면에 보내도 되는 정보만 담습니다. 비밀번호 해시는 일부러 다른 타입(LoginUser)에 둡니다. */
public record User(long id, String email, String name, Role role) {
}
