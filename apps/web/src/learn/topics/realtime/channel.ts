type Listener = (count: number) => void;

/** 진짜 연결을 쌓으면 이 사이트의 다른 요청까지 막히므로, 구독만 흉내 낸 작은 통로입니다. */
export function createChannel() {
  const listeners = new Set<Listener>();
  return {
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    send: () => listeners.forEach((listener) => listener(listeners.size)),
  };
}
