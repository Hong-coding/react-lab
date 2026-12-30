/* eslint-disable react-hooks/rules-of-hooks -- 규칙을 어기면 어떻게 되는지 보여 주는 예제입니다. */
import { useState } from 'react';

export default function Profile() {
  const [loggedIn, setLoggedIn] = useState(false);
  if (loggedIn) {
    // 문제: 로그인한 뒤에만 부르므로 훅의 개수가 달라집니다. React가 오류를 내고 멈춥니다.
    const [name] = useState('하늘');
    return <p>{name} 님 반갑습니다</p>;
  }
  return (
    <button type="button" className="btn" onClick={() => setLoggedIn(true)}>
      들어가기
    </button>
  );
}
