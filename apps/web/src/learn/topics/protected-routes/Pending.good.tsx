import { useEffect, useState } from 'react';
import { wait } from '../../ui/helpers';

export default function Page() {
  // undefined는 "아직 모름", null은 "로그인 안 함"입니다.
  const [user, setUser] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    void wait(1500).then(() => setUser('하늘'));
  }, []);

  if (user === undefined) return <p role="status">확인하는 중입니다</p>;
  if (user === null) return <p className="notice notice-error">로그인해 주세요.</p>;
  return <p>{user} 님의 주문 목록</p>;
}
