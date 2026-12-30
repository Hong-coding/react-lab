import { useRef } from 'react';

export default function LikeCounter() {
  const likes = useRef(0);
  return (
    <div className="row">
      <button
        type="button"
        className="btn"
        onClick={() => {
          // 문제: 값은 늘지만 다시 그리지 않으므로 화면은 0에 멈춰 있습니다. (어긴 규칙: refs)
          likes.current += 1;
        }}
      >
        좋아요
      </button>
      <span className="num">{likes.current}</span>
    </div>
  );
}
