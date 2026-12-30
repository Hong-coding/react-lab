package lab.cafe.product;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lab.cafe.common.CanOmit;
import org.jspecify.annotations.Nullable;

/**
 * 등록과 수정이 함께 씁니다. 화면이 이미 검사했더라도 서버에서 다시 검사합니다.
 * 주소만 알면 화면 없이도 요청을 보낼 수 있기 때문입니다.
 * int가 아니라 Integer인 까닭은, 값이 빠졌을 때 0으로 채워지지 않고 "없음"으로 남아야 잡아낼 수 있어서입니다.
 *
 * @param version 화면이 보고 있던 상품의 버전. 수정할 때만 필요합니다.
 */
public record ProductInput(
        @NotBlank(message = "상품 이름을 입력해 주세요.")
        @Size(max = 40, message = "40자까지 쓸 수 있습니다.")
        String name,

        @NotNull(message = "분류를 골라 주세요.")
        @Positive(message = "분류를 골라 주세요.")
        Long categoryId,

        @NotNull(message = "가격을 숫자로 입력해 주세요.")
        @Min(value = 0, message = "0원 이상이어야 합니다.")
        @Max(value = 1_000_000, message = "100만 원까지 입력할 수 있습니다.")
        Integer price,

        @NotNull(message = "설명이 없으면 빈 글자를 보내 주세요.")
        @Size(max = 500, message = "500자까지 쓸 수 있습니다.")
        String description,

        // 아무 주소나 받으면 외부 이미지를 심을 수 있으므로 우리 서버가 만든 경로만 허용합니다.
        @Pattern(regexp = "^/api/uploads/[a-f0-9-]+\\.(png|jpg|webp)$", message = "올린 이미지만 쓸 수 있습니다.")
        @Nullable String imageUrl,

        @NotNull(message = "품절 여부를 골라 주세요.")
        Boolean soldOut,

        @CanOmit @Nullable Integer version) {

    /** 앞뒤 빈칸을 먼저 지웁니다. 그래야 빈칸만 넣은 이름이 @NotBlank에 걸리고 저장된 값도 깔끔합니다. */
    public ProductInput {
        name = name == null ? null : name.strip();
        description = description == null ? null : description.strip();
    }
}
