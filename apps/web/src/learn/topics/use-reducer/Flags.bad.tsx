import { useState } from 'react';

export default function Payment() {
  // 문제: 서로 얽힌 값이 셋으로 흩어져 있어, 하나만 빠뜨려도 모순된 상태가 됩니다.
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');
  const [paid, setPaid] = useState(false);

  const fail = () => {
    setPaying(false);
    setError('카드를 읽지 못했습니다.');
  };
  const succeed = () => {
    // setPaying(false)와 setError('')를 잊었습니다.
    setPaid(true);
  };

  return (
    <div className="stack">
      <div className="row">
        <button type="button" className="btn" onClick={() => setPaying(true)}>
          결제
        </button>
        <button type="button" className="btn" onClick={fail}>
          실패
        </button>
        <button type="button" className="btn" onClick={succeed}>
          성공
        </button>
      </div>
      {paying && <p>결제하는 중입니다</p>}
      {error && <p>{error}</p>}
      {paid && <p>결제했습니다</p>}
    </div>
  );
}
