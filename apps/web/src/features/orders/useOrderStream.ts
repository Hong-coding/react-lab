import type { OrderEvent } from '@react-lab/shared';
import { useEffect, useRef } from 'react';
import { api } from '@/shared/api/client';

const RETRY_MS = 5000;

/** SSE 연결은 React 밖의 자원입니다. 그래서 effect로 열고, 정리 함수로 반드시 닫습니다. */
export function useOrderStream(onEvent: (event: OrderEvent) => void): void {
  const latest = useRef(onEvent);
  useEffect(() => {
    latest.current = onEvent;
  });

  useEffect(() => {
    let source: EventSource | undefined;
    let timer: number | undefined;
    let stopped = false;

    const connect = () => {
      source = new EventSource('/api/orders/stream');
      source.onmessage = (message: MessageEvent<string>) =>
        latest.current(JSON.parse(message.data) as OrderEvent);
      source.onerror = () => {
        // 잠깐 끊긴 것은 브라우저가 알아서 다시 잇습니다. 401 같은 응답이면 CLOSED가 되고 거기서 끝납니다.
        if (source?.readyState !== EventSource.CLOSED) return;
        timer = window.setTimeout(() => void renewAndConnect(), RETRY_MS);
      };
    };
    const renewAndConnect = async () => {
      // 아무 API나 한 번 부르면 api client가 만료된 토큰을 갱신해 줍니다.
      const user = await api('/auth/me').catch(() => undefined);
      if (!stopped && user !== null) connect();
    };

    connect();
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      source?.close();
    };
  }, []);
}
