import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { RouterSandbox } from '../../ui/RouterSandbox';

export default function Demo() {
  return (
    <RouterSandbox
      start="/write"
      routes={[
        { path: '/', element: <Link to="/write">다시 쓰기(글이 사라졌습니다)</Link> },
        { path: '/write', element: <Write /> },
      ]}
    />
  );
}

function Write() {
  const [text, setText] = useState('');
  useEffect(() => {
    if (!text) return;
    // 문제: 탭을 닫을 때만 막습니다. 앱 안의 링크를 누르면 이 이벤트가 울리지 않습니다.
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [text]);
  return (
    <div className="row">
      <input aria-label="글" value={text} onChange={(e) => setText(e.target.value)} />
      <Link to="/">나가기</Link>
    </div>
  );
}
