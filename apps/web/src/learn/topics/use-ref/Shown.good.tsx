import { useState } from 'react';

export default function LikeCounter() {
  // 화면에 보이는 값은 state입니다.
  const [likes, setLikes] = useState(0);
  return (
    <div className="row">
      <button type="button" className="btn" onClick={() => setLikes((n) => n + 1)}>
        좋아요
      </button>
      <span className="num">{likes}</span>
    </div>
  );
}
