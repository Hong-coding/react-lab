import { useState } from 'react';
import { Modal } from '@/shared/ui/Modal';

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [bubbled, setBubbled] = useState(0);

  return (
    // 이벤트가 React 트리를 따라 올라오는 것을 세려고 바깥에서 듣습니다.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div className="card" style={{ overflow: 'hidden' }} onClick={() => setBubbled((n) => n + 1)}>
      <div className="row">
        <button type="button" className="btn" onClick={() => setOpen(true)}>
          창 열기
        </button>
        <span className="num">이 상자가 들은 클릭 {bubbled}번</span>
      </div>
      {open && (
        <Modal title="부모의 스타일에 갇히지 않는 창" onClose={() => setOpen(false)}>
          <p>코드로는 상자 안에 있지만, 화면에는 body 바로 아래에 그려집니다.</p>
          <div className="row">
            <button type="button" className="btn">
              눌러도 아무 일 없는 버튼
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setOpen(false)}>
              닫기
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
