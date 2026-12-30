package lab.cafe.memo;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MemoInput(
        @NotBlank(message = "내용을 입력해 주세요.")
        @Size(max = 60, message = "60자까지 쓸 수 있습니다.")
        String text) {

    public MemoInput {
        text = text == null ? null : text.strip();
    }
}
