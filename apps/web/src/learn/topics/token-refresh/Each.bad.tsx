import { useState } from 'react';
import { createFakeServer } from './fakeServer';

export default function Page() {
  const [result, setResult] = useState('');
  const run = async () => {
    const server = createFakeServer();
    const token = server.current();
    // 문제: 401을 받은 요청마다 각자 갱신합니다. 첫 번째만 성공하고 나머지는 옛 토큰이 됩니다.
    const all = await Promise.allSettled([1, 2, 3].map(() => server.refresh(token)));
    const failed = all.filter((r) => r.status === 'rejected').length;
    setResult(`갱신 ${server.calls()}번, 실패 ${failed}번 → 로그아웃됩니다`);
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
