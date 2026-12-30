package lab.cafe.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** BCrypt는 앞 72바이트만 보므로 비밀번호를 그보다 길게 받지 않습니다. */
public record LoginInput(
        @NotBlank(message = "이메일을 입력해 주세요.")
        @Email(message = "이메일 형식이 아닙니다.")
        @Size(max = 100, message = "100자까지 쓸 수 있습니다.")
        String email,

        @NotBlank(message = "비밀번호를 입력해 주세요.")
        @Size(max = 72, message = "72자까지 쓸 수 있습니다.")
        String password) {

    /** record는 toString이 모든 값을 보여 줍니다. 로그에 찍혀도 비밀번호가 남지 않게 가립니다. */
    @Override
    public String toString() {
        return "LoginInput[email=" + email + ", password=***]";
    }
}
