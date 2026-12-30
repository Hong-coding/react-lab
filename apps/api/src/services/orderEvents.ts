import type { OrderEvent } from '@react-lab/shared';

type Listener = (event: OrderEvent) => void;

/** 주문 서비스는 "누가 듣는지" 모르고 알리기만 합니다. 그래서 SSE를 다른 방식으로 바꾸기 쉽습니다. */
export class OrderEvents {
  private readonly listeners = new Set<Listener>();

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  publish(event: OrderEvent): void {
    for (const listener of this.listeners) listener(event);
  }
}
