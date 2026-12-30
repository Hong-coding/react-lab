import { useEffect, useState } from 'react';
import { wait } from '../../ui/helpers';

export default function Page() {
  const [user, setUser] = useState<string | null>(null);
  useEffect(() => {
    void wait(1500).then(() => setUser('하늘')); // 서버에 누구인지 물어보는 시간
  }, []);

  // 문제: "아직 모름"과 "로그인 안 함"이 둘 다 null입니다. 로그인한 사람에게 로그인 화면이 보입니다.
  if (!user) return <p className="notice notice-error">로그인해 주세요.</p>;
  return <p>{user} 님의 주문 목록</p>;
}
