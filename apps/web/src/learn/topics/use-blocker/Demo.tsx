import { useState } from 'react';
import { Link, useBlocker } from 'react-router';
import { RouterSandbox } from '../../ui/RouterSandbox';

export default function Demo() {
  return (
    <RouterSandbox
      start="/review"
      routes={[
        { path: '/', element: <Link to="/review">후기 쓰러 가기</Link> },
        { path: '/review', element: <Review /> },
      ]}
    />
  );
}

function Review() {
  const [text, setText] = useState('');
  // 함수가 true를 돌려주면 이동을 붙잡습니다.
  const blocker = useBlocker(() => text !== '');

  return (
    <div className="stack">
      <Link to="/">처음으로</Link>
      <textarea
        className="input"
        aria-label="후기"
        placeholder="몇 글자 적고 '처음으로'를 눌러 보세요"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {blocker.state === 'blocked' && (
        <div className="notice row" role="alert">
          쓰던 후기가 사라집니다.
          <button type="button" className="btn" onClick={() => blocker.reset()}>
            계속 쓰기
          </button>
          <button type="button" className="btn btn-danger" onClick={() => blocker.proceed()}>
            버리고 나가기
          </button>
        </div>
      )}
    </div>
  );
}
