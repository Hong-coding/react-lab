package lab.cafe.auth;

/** 로그인을 확인할 때만 씁니다. 해시가 응답에 섞여 나가지 않도록 User와 나눴습니다. */
record LoginUser(long id, String email, String name, Role role, String passwordHash) {

    User toUser() {
        return new User(id, email, name, role);
    }
}
