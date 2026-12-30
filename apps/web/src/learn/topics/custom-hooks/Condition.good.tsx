import { useState } from 'react';

export default function Profile() {
  const [loggedIn, setLoggedIn] = useState(false);
  if (loggedIn) return <Welcome />;
  return (
    <button type="button" className="btn" onClick={() => setLoggedIn(true)}>
      들어가기
    </button>
  );
}

// 조건에 따라 "훅"이 아니라 "컴포넌트"를 켜고 끕니다. 각 컴포넌트 안에서는 순서가 늘 같습니다.
function Welcome() {
  const [name] = useState('하늘');
  return <p>{name} 님 반갑습니다</p>;
}
