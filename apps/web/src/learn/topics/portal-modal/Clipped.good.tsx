import { useState } from 'react';
import { createPortal } from 'react-dom';

export default function Card() {
  const [spot, setSpot] = useState<{ top: number; left: number } | null>(null);
  return (
    <div
      className="card"
      style={{ position: 'relative', height: 80, overflow: 'hidden', transform: 'scale(1)' }}
    >
      <button
        type="button"
        className="btn"
        onClick={(e) => {
          const { bottom, left } = e.currentTarget.getBoundingClientRect();
          // 문서 기준 위치로 바꿔야 스크롤해도 버튼을 따라다닙니다.
          setSpot(spot ? null : { top: bottom + window.scrollY + 4, left: left + window.scrollX });
        }}
      >
        안내 {spot ? '닫기' : '열기'}
      </button>
      {spot &&
        createPortal(
          <div className="notice" style={{ position: 'absolute', zIndex: 30, ...spot }}>
            첫째 줄
            <br />
            둘째 줄(보입니다)
            <br />
            셋째 줄
          </div>,
          document.body,
        )}
    </div>
  );
}
