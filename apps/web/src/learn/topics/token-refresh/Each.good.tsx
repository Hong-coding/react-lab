import { useState } from 'react';
import { createFakeServer } from './fakeServer';

export default function Page() {
  const [result, setResult] = useState('');
  const run = async () => {
    const server = createFakeServer();
    let refreshing: Promise<void> | null = null;
    // 진행 중인 갱신이 있으면 새로 부르지 않고 같은 Promise를 기다립니다.
    const refreshOnce = () => (refreshing ??= server.refresh(server.current()));
    const all = await Promise.allSettled([1, 2, 3].map(refreshOnce));
    const failed = all.filter((r) => r.status === 'rejected').length;
    setResult(`갱신 ${server.calls()}번, 실패 ${failed}번 → 그대로 이어집니다`);
  };
  return (
    <div className="row">
      <button type="button" className="btn" onClick={() => void run()}>
        동시에 세 요청이 만료됨
      </button>
      <span>{result}</span>
    </div>
  );
}
