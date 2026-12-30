package lab.cafe.dev;

import jakarta.annotation.PostConstruct;
import java.io.IOException;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/**
 * 실행 스크립트(scripts/api.mjs)가 꺼지면 이 서버도 스스로 꺼집니다.
 * Windows에서는 터미널을 닫거나 부모를 강제로 끝내도 자식 Java가 남아 포트를 붙잡는 일이 잦습니다.
 * 부모와 이어진 표준 입력은 부모가 어떻게 끝나든 닫히므로, 그것을 신호로 씁니다.
 */
@Component
@ConditionalOnProperty("lab.exit-with-parent")
class ExitWithParent {

    @PostConstruct
    void watch() {
        Thread.ofPlatform().daemon().name("exit-with-parent").start(() -> {
            try {
                while (System.in.read() != -1) {
                    // 들어온 글자는 쓰지 않습니다. 닫혔는지만 봅니다.
                }
            } catch (IOException e) {
                // 읽을 수 없게 된 것도 부모가 사라진 것과 같습니다.
            }
            System.exit(0);
        });
    }
}
