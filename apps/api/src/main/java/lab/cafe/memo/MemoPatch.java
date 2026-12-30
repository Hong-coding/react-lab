package lab.cafe.memo;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Size;
import lab.cafe.common.CanOmit;
import org.jspecify.annotations.Nullable;

/** 보낸 값만 바꿉니다. 빠진 값은 null로 들어오고, SQL의 COALESCE가 원래 값을 남깁니다. */
public record MemoPatch(
        @Size(min = 1, max = 60, message = "1~60자로 입력해 주세요.")
        @CanOmit @Nullable String text,
        @CanOmit @Nullable Boolean done) {

    public MemoPatch {
        text = text == null ? null : text.strip();
    }

    @JsonIgnore
    @AssertTrue(message = "바꿀 값이 없습니다.")
    public boolean isSomethingToChange() {
        return text != null || done != null;
    }
}
