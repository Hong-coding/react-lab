import { useState } from 'react';

export default function Card() {
  const [open, setOpen] = useState(false);
  return (
    // 문제: 부모의 overflow: hidden 때문에 안내 창이 잘립니다. z-index를 올려도 소용이 없습니다.
    <div
      className="card"
      style={{ position: 'relative', height: 80, overflow: 'hidden', transform: 'scale(1)' }}
    >
      <button type="button" className="btn" onClick={() => setOpen(!open)}>
        안내 {open ? '닫기' : '열기'}
      </button>
      {open && (
        <div className="notice" style={{ position: 'fixed', top: 56, left: 18, zIndex: 99999 }}>
          첫째 줄
          <br />
          둘째 줄(보이나요?)
          <br />
          셋째 줄
        </div>
      )}
    </div>
  );
}
