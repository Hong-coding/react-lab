import { useEffect, useState } from 'react';
import { Link, useBlocker } from 'react-router';
import { RouterSandbox } from '../../ui/RouterSandbox';

export default function Demo() {
  return (
    <RouterSandbox
      start="/write"
      routes={[
        { path: '/', element: <Link to="/write">다시 쓰기</Link> },
        { path: '/write', element: <Write /> },
      ]}
    />
  );
}

function Write() {
  const [text, setText] = useState('');
  const blocker = useBlocker(() => text !== '');
  useEffect(() => {
    if (!text) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [text]);
  return (
    <div className="row">
      <input aria-label="글" value={text} onChange={(e) => setText(e.target.value)} />
      <Link to="/">나가기</Link>
      {blocker.state === 'blocked' && (
        <button type="button" className="btn btn-danger" onClick={() => blocker.proceed()}>
          정말 나가기
        </button>
      )}
    </div>
  );
}
