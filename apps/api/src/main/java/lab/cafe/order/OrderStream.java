package lab.cafe.order;

import jakarta.annotation.PreDestroy;
import java.io.IOException;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

/**
 * 열려 있는 화면들에 주문 소식을 흘려보냅니다. 주문 서비스는 "누가 듣는지" 모르고 알리기만 하므로,
 * SSE를 다른 방식으로 바꿔도 이 파일만 고치면 됩니다.
 */
@Component
class OrderStream {

    private static final long NO_TIMEOUT = 0L;

    // 보내는 도중에 화면이 닫혀 목록이 바뀌어도 안전한 목록입니다.
    private final List<SseEmitter> emitters = new CopyOnWriteArrayList<>();

    SseEmitter connect() {
        SseEmitter emitter = new SseEmitter(NO_TIMEOUT);
        emitter.onCompletion(() -> emitters.remove(emitter));
        emitter.onError(e -> emitters.remove(emitter));
        emitters.add(emitter);
        // 바로 한 줄을 보내야 브라우저가 "연결됨"으로 봅니다. 끊기면 3초 뒤에 다시 연결하라는 뜻이기도 합니다.
        send(emitter, SseEmitter.event().reconnectTime(3000));
        return emitter;
    }

    /** 저장이 확정된 뒤에 알립니다. 먼저 알리면 되돌려진(롤백) 주문이 화면에 뜰 수 있습니다. */
    @TransactionalEventListener
    void publish(OrderEvent event) {
        emitters.forEach(e -> send(e, SseEmitter.event().data(event, MediaType.APPLICATION_JSON)));
    }

    /** 오래 조용하면 중간 장비가 연결을 끊습니다. 주석 줄은 화면에 전달되지 않습니다. */
    @Scheduled(fixedRate = 25_000)
    void heartbeat() {
        emitters.forEach(e -> send(e, SseEmitter.event().comment("ping")));
    }

    @PreDestroy
    void close() {
        emitters.forEach(SseEmitter::complete);
    }

    private void send(SseEmitter emitter, SseEmitter.SseEventBuilder event) {
        try {
            emitter.send(event);
        } catch (IOException | IllegalStateException e) {
            // 화면을 닫은 사용자입니다. 오류가 아니므로 목록에서만 뺍니다.
            emitters.remove(emitter);
        }
    }
}
